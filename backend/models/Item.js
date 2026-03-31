const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    // "lost" or "found"
    type: { type: String, enum: ["lost", "found"], required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: {
      type: String,
      enum: [
        "electronics",
        "documents",
        "clothing",
        "accessories",
        "pets",
        "keys",
        "bags",
        "other",
      ],
      default: "other",
    },
    location: { type: String, required: true, trim: true, maxlength: 300 },
    date: { type: Date, required: true },
    howLost: { type: String, trim: true, maxlength: 2000 },
    image: { type: String }, // file path or URL
    status: {
      type: String,
      enum: ["active", "matched", "claimed", "resolved"],
      default: "active",
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    contactVisible: { type: Boolean, default: false }, // hidden until admin approves
  },
  { timestamps: true }
);

// Text index for matching
itemSchema.index({ title: "text", description: "text" });

module.exports = mongoose.model("Item", itemSchema);
