const jimp = require("jimp");
const path = require("path");

// jimp v1.x supported formats
const SUPPORTED_EXT = /\.(jpg|jpeg|png|gif|bmp)$/i;

/**
 * Check if jimp can process this file type.
 */
function isSupported(filePath) {
  return SUPPORTED_EXT.test(filePath);
}

/**
 * Compute a perceptual hash for an image file using jimp v1.x.
 */
async function computeHash(imagePath) {
  const img = await jimp.Jimp.read(imagePath);
  return img.hash();
}

/**
 * Compare two image paths and return a similarity score (0-100).
 * Uses jimp v1.x compareHashes() which returns 0 (identical) to 1 (totally different).
 */
async function compareImages(pathA, pathB) {
  try {
    if (!isSupported(pathA) || !isSupported(pathB)) {
      return 0; // skip unsupported formats like webp
    }
    const [hashA, hashB] = await Promise.all([
      computeHash(pathA),
      computeHash(pathB),
    ]);
    const distance = jimp.compareHashes(hashA, hashB); // 0 = same, ~1 = very different
    const score = Math.round((1 - distance) * 100);
    return Math.max(0, Math.min(100, score));
  } catch (err) {
    console.error(`Image comparison error [${path.basename(pathA)}] vs [${path.basename(pathB)}]:`, err.message);
    return 0;
  }
}

/**
 * Get match label and color based on score.
 */
function getMatchLabel(score) {
  if (score >= 80) return { label: "High Match ✅", color: "success" };
  if (score >= 55) return { label: "Possible Match 🔎", color: "warning" };
  if (score >= 30) return { label: "Low Match", color: "info" };
  return { label: "No Match ❌", color: "danger" };
}

module.exports = { compareImages, getMatchLabel, isSupported };
