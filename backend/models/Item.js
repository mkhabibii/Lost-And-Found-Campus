const mongoose = require("mongoose");

const ItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, required: true }, // ID / KTM, Elektronik, Kunci, Tas / Buku, Dompet / Perhiasan, Sepatu, Lainnya
    status: {
      type: String,
      enum: ["Hilang", "Ditemukan", "Selesai"],
      required: true,
    },
    location: { type: String, required: true },
    date: { type: Date, required: true },
    description: { type: String },
    imagePath: { type: String }, // Path file foto di server
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    }, // Pembuat postingan
    claimantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    }, // Pengklaim
  },
  { timestamps: true }
);

module.exports = mongoose.model("Item", ItemSchema);
