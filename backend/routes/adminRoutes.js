const express = require("express");
const {
  getAllMatches,
  approveMatch,
  rejectMatch,
  getStats,
} = require("../controllers/adminController");
const { protect, admin } = require("../middleware/auth");

const router = express.Router();

// All admin routes require authentication + admin role
router.use(protect, admin);

router.get("/matches", getAllMatches);
router.put("/matches/:id/approve", approveMatch);
router.put("/matches/:id/reject", rejectMatch);
router.get("/stats", getStats);

module.exports = router;
