const express = require("express");
const router = express.Router();
const multer = require("multer");
const itemController = require("../controllers/itemController");
const auth = require("../middleware/authMiddleware");

// Konfigurasi simpan foto
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// Alamat: /api/items
router.post("/", auth, upload.single("image"), itemController.createItem);
router.get("/", itemController.getItems);

module.exports = router;
