const express = require("express");
const { body } = require("express-validator");
const {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
  getMyMatches,
  requestClaim,
} = require("../controllers/itemController");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

router.get("/", getItems);
router.get("/my-matches", protect, getMyMatches);
router.put("/matches/:id/claim", protect, requestClaim);
router.get("/:id", getItemById);

router.post(
  "/",
  protect,
  upload.single("image"),
  [
    body("type").isIn(["lost", "found"]).withMessage("Type must be lost or found"),
    body("title").trim().notEmpty().withMessage("Title is required").isLength({ max: 200 }),
    body("description").trim().notEmpty().withMessage("Description is required").isLength({ max: 2000 }),
    body("location").trim().notEmpty().withMessage("Location is required").isLength({ max: 300 }),
    body("date").isISO8601().withMessage("Valid date is required"),
  ],
  createItem
);

router.put("/:id", protect, upload.single("image"), updateItem);
router.delete("/:id", protect, deleteItem);

module.exports = router;
