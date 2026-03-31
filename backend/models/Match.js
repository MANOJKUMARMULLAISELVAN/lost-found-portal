const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
  {
    lostItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true,
    },
    foundItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true,
    },
    score: { type: Number, default: 0 }, // similarity score 0-100
    status: {
      type: String,
      enum: ["pending", "claim_requested", "approved", "rejected"],
      default: "pending",
    },
    adminNotes: { type: String, maxlength: 500 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Match", matchSchema);
