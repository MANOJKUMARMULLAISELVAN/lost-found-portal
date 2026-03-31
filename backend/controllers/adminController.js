const Item = require("../models/Item");
const Match = require("../models/Match");
const User = require("../models/User");

// @desc    Get all matches (admin)
// @route   GET /api/admin/matches
exports.getAllMatches = async (req, res) => {
  try {
    const matches = await Match.find()
      .populate({
        path: "lostItem",
        populate: { path: "user", select: "name email phone" },
      })
      .populate({
        path: "foundItem",
        populate: { path: "user", select: "name email phone" },
      })
      .sort({ createdAt: -1 });

    res.json(matches);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Approve a match (reveals contact info)
// @route   PUT /api/admin/matches/:id/approve
exports.approveMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: "Match not found" });

    match.status = "approved";
    match.adminNotes = req.body.notes || "";
    await match.save();

    // Reveal contact info on both items
    await Item.findByIdAndUpdate(match.lostItem, { contactVisible: true, status: "matched" });
    await Item.findByIdAndUpdate(match.foundItem, { contactVisible: true, status: "matched" });

    res.json({ message: "Match approved, contact info revealed", match });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Reject a match
// @route   PUT /api/admin/matches/:id/reject
exports.rejectMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: "Match not found" });

    match.status = "rejected";
    match.adminNotes = req.body.notes || "";
    await match.save();

    res.json({ message: "Match rejected", match });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const [totalLost, totalFound, totalMatches, totalUsers, pendingMatches] =
      await Promise.all([
        Item.countDocuments({ type: "lost" }),
        Item.countDocuments({ type: "found" }),
        Match.countDocuments(),
        User.countDocuments(),
        Match.countDocuments({ status: { $in: ["pending", "claim_requested"] } }),
      ]);

    res.json({ totalLost, totalFound, totalMatches, totalUsers, pendingMatches });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
