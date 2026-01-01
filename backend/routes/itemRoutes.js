const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const itemController = require("../controllers/itemController");
const auth = require("../middleware/authMiddleware");

// Konfigurasi simpan foto dengan validasi
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "uploads/";
    // Pastikan folder uploads ada
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Gunakan timestamp + nama file yang di-sanitize
    const sanitizedName = file.originalname.replace(/\s/g, "_");
    const filename = Date.now() + "-" + sanitizedName;
    cb(null, filename);
  },
});

// File filter untuk validasi tipe file
const fileFilter = (req, file, cb) => {
  // Hanya terima file gambar
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Hanya file gambar yang diperbolehkan!"), false);
  }
};

// Konfigurasi multer dengan validasi
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // Maksimal 5MB
  },
});

// Alamat: /api/items
router.post("/", auth, upload.single("image"), itemController.createItem);
router.get("/", itemController.getItems);
router.patch("/:id/status", auth, itemController.updateItemStatus);
router.delete("/:id", auth, itemController.deleteItem);

// Error handling untuk multer
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ msg: "Ukuran file terlalu besar. Maksimal 5MB." });
    }
    return res.status(400).json({ msg: err.message });
  } else if (err) {
    return res.status(400).json({ msg: err.message });
  }
  next();
});

module.exports = router;
