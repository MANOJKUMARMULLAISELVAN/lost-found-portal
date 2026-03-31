const path = require("path");
const fs = require("fs");
const Item = require("../models/Item");
const { compareImages, getMatchLabel, isSupported } = require("../services/imageMatcher");

const DATASET_DIR = path.join(__dirname, "../dataset");

/**
 * @desc  Compare uploaded image against dataset folder AND found items in DB
 * @route POST /api/search/image
 */
exports.searchByImage = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No image uploaded" });
  }

  const uploadedPath = req.file.path;
  const results = [];

  try {
    // ─── 1. Compare against dataset folder images ─────────────────────────
    if (fs.existsSync(DATASET_DIR)) {
      const datasetFiles = fs.readdirSync(DATASET_DIR).filter((f) =>
        isSupported(f)
      );

      const datasetComparisons = await Promise.all(
        datasetFiles.map(async (file) => {
          const filePath = path.join(DATASET_DIR, file);
          const score = await compareImages(uploadedPath, filePath);
          const { label, color } = getMatchLabel(score);
          const name = path.parse(file).name;
          return {
            source: "dataset",
            name: name.charAt(0).toUpperCase() + name.slice(1),
            imageUrl: `/dataset/${file}`,
            score,
            label,
            color,
          };
        })
      );
      results.push(...datasetComparisons);
    }

    // ─── 2. Compare against found items in MongoDB with images ───────────
    const foundItems = await Item.find({
      type: "found",
      status: "active",
      image: { $exists: true, $ne: null },
    })
      .populate("user", "name")
      .limit(50);

    const dbComparisons = await Promise.all(
      foundItems.map(async (item) => {
        // Build absolute path to the stored upload
        const imgRelative = item.image.replace(/^\//, "");
        const imgAbsPath = path.join(__dirname, "../", imgRelative);

        if (!fs.existsSync(imgAbsPath)) return null;

        const score = await compareImages(uploadedPath, imgAbsPath);
        const { label, color } = getMatchLabel(score);

        return {
          source: "database",
          itemId: item._id,
          name: item.title,
          description: item.description,
          location: item.location,
          category: item.category,
          postedBy: item.user?.name || "Unknown",
          imageUrl: item.image,
          score,
          label,
          color,
        };
      })
    );

    results.push(...dbComparisons.filter(Boolean));

    // ─── 3. Sort by score descending, return top 10 ──────────────────────
    results.sort((a, b) => b.score - a.score);
    const top = results.slice(0, 10);

    // Clean up the uploaded temp file after comparison
    fs.unlink(uploadedPath, () => {});

    res.json({
      uploadedImageName: req.file.originalname,
      totalCompared: results.length,
      results: top,
    });
  } catch (error) {
    // Clean up on error too
    try { fs.unlinkSync(uploadedPath); } catch (_) {}
    console.error("Image search error:", error);
    res.status(500).json({ message: "Search failed", error: error.message });
  }
};
