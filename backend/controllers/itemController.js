const { validationResult } = require("express-validator");
const Item = require("../models/Item");
const Match = require("../models/Match");

// Helper: compute simple text similarity score (0-100)
function computeSimilarity(textA, textB) {
  const wordsA = textA.toLowerCase().split(/\W+/).filter(Boolean);
  const wordsB = new Set(textB.toLowerCase().split(/\W+/).filter(Boolean));
  if (wordsA.length === 0) return 0;
  const common = wordsA.filter((w) => wordsB.has(w)).length;
  return Math.round((common / Math.max(wordsA.length, wordsB.size)) * 100);
}

// @desc    Create a new item (lost or found)
// @route   POST /api/items
exports.createItem = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { type, title, description, category, location, date } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : null;

    const item = await Item.create({
      type,
      title,
      description,
      category,
      location,
      date,
      image,
      user: req.user._id,
    });

    // Auto-match: find opposite type items and compute similarity
    const oppositeType = type === "lost" ? "found" : "lost";
    const candidates = await Item.find({
      type: oppositeType,
      status: "active",
      category: category,
    });

    for (const candidate of candidates) {
      const titleScore = computeSimilarity(title, candidate.title);
      const descScore = computeSimilarity(description, candidate.description);
      const locScore = computeSimilarity(location, candidate.location);
      const totalScore = Math.round(
        titleScore * 0.4 + descScore * 0.4 + locScore * 0.2
      );

      if (totalScore >= 30) {
        // Threshold for a potential match
        await Match.create({
          lostItem: type === "lost" ? item._id : candidate._id,
          foundItem: type === "found" ? item._id : candidate._id,
          score: totalScore,
        });
      }
    }

    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all items with optional filters
// @route   GET /api/items
exports.getItems = async (req, res) => {
  try {
    const { type, category, location, status, search } = req.query;
    const filter = {};

    if (type) filter.type = type;
    if (category) filter.category = category;
    if (location) filter.location = { $regex: location, $options: "i" };
    if (status) filter.status = status;
    else filter.status = "active";
    if (search) filter.$text = { $search: search };

    const items = await Item.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    // Hide contact info for items where contactVisible is false
    const sanitized = items.map((item) => {
      const obj = item.toObject();
      if (!obj.contactVisible) {
        obj.user = { name: obj.user.name }; // hide email
      }
      return obj;
    });

    res.json(sanitized);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get single item by ID
// @route   GET /api/items/:id
exports.getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate(
      "user",
      "name email phone"
    );
    if (!item) return res.status(404).json({ message: "Item not found" });

    const obj = item.toObject();
    if (!obj.contactVisible && String(item.user._id) !== String(req.user?._id)) {
      obj.user = { name: obj.user.name };
    }
    res.json(obj);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update own item
// @route   PUT /api/items/:id
exports.updateItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    if (String(item.user) !== String(req.user._id)) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const updates = req.body;
    if (req.file) updates.image = `/uploads/${req.file.filename}`;

    const updated = await Item.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete own item
// @route   DELETE /api/items/:id
exports.deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    if (
      String(item.user) !== String(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await item.deleteOne();
    res.json({ message: "Item removed" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get matches for the current user
// @route   GET /api/items/my-matches
exports.getMyMatches = async (req, res) => {
  try {
    const userItems = await Item.find({ user: req.user._id }).select("_id");
    const itemIds = userItems.map((i) => i._id);

    const matches = await Match.find({
      $or: [{ lostItem: { $in: itemIds } }, { foundItem: { $in: itemIds } }],
    })
      .populate("lostItem", "title description image location date")
      .populate("foundItem", "title description image location date")
      .sort({ score: -1 });

    res.json(matches);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Request to claim a matched item
// @route   PUT /api/items/matches/:id/claim
exports.requestClaim = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate("lostItem")
      .populate("foundItem");

    if (!match) return res.status(404).json({ message: "Match not found" });

    // Verify user owns one of the items
    const ownsLost = String(match.lostItem.user) === String(req.user._id);
    const ownsFound = String(match.foundItem.user) === String(req.user._id);

    if (!ownsLost && !ownsFound) {
      return res.status(403).json({ message: "Not authorized to claim this match" });
    }

    if (match.status !== "pending") {
      return res.status(400).json({ message: `Match is already ${match.status}` });
    }

    match.status = "claim_requested";
    await match.save();

    res.json({ message: "Claim requested! Waiting for admin approval.", match });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
