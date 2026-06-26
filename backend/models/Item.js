const mongoose = require("mongoose");

const ItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, required: true },
    status: {
      type: String,
      enum: ["Hilang", "Ditemukan", "Selesai"],
      required: true,
    },
    location: { type: String, required: true },
    date: { type: Date, required: true },
    description: { type: String },
    imagePath: { type: String },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    claimantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Item", ItemSchema);
