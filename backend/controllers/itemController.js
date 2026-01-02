const Item = require("../models/Item");
const fs = require("fs");
const path = require("path");

exports.createItem = async (req, res) => {
  try {
    const { title, category, status, location, date, description } = req.body;

    // Validasi input wajib
    if (!title || !category || !status || !location || !date) {
      return res.status(400).json({
        msg: "Data tidak lengkap. Pastikan semua field terisi.",
        missing: {
          title: !title,
          category: !category,
          status: !status,
          location: !location,
          date: !date,
        },
      });
    }

    // Validasi file upload
    if (!req.file) {
      return res.status(400).json({
        msg: "Foto barang wajib diupload.",
      });
    }

    // Normalize path untuk konsistensi (Windows menggunakan backslash)
    const normalizedPath = req.file.path.replace(/\\/g, "/");

    const newItem = new Item({
      title,
      category,
      status,
      location,
      date,
      description: description || "",
      imagePath: normalizedPath,
      userId: req.user.id, // Dari middleware auth
    });

    await newItem.save();

    console.log("✅ Item created successfully:", newItem._id);
    res.status(201).json(newItem);
  } catch (err) {
    console.error("❌ Error creating item:", err);

    // Kirim error yang lebih informatif
    res.status(500).json({
      msg: "Gagal membuat postingan",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

// Fungsi untuk ambil semua barang (untuk Dashboard nanti)
exports.getItems = async (req, res) => {
  try {
    const items = await Item.find()
      .populate("userId", "name email whatsapp")
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).send("Gagal mengambil data");
  }
};

// Fungsi untuk update status item (mark as complete)
exports.updateItemStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validasi status
    const validStatuses = ["Hilang", "Ditemukan", "Selesai"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        msg: "Status tidak valid. Pilih: Hilang, Ditemukan, atau Selesai",
      });
    }

    // Cari item
    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({ msg: "Item tidak ditemukan" });
    }

    // Validasi: Hanya pemilik yang bisa update
    if (item.userId.toString() !== req.user.id) {
      return res.status(403).json({ msg: "Anda tidak memiliki akses untuk mengubah item ini" });
    }

    // Update status
    item.status = status;
    await item.save();

    console.log(`✅ Item ${id} status updated to: ${status}`);

    // Populate userId sebelum return
    await item.populate("userId", "name");

    res.json({
      msg: "Status berhasil diupdate",
      item: item,
    });
  } catch (err) {
    console.error("❌ Error updating item status:", err);
    res.status(500).json({
      msg: "Gagal mengupdate status",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

// Fungsi untuk delete item
exports.deleteItem = async (req, res) => {
  try {
    const { id } = req.params;

    // Cari item
    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({ msg: "Item tidak ditemukan" });
    }

    // Validasi: Hanya pemilik yang bisa delete
    if (item.userId.toString() !== req.user.id) {
      return res.status(403).json({ msg: "Anda tidak memiliki akses untuk menghapus item ini" });
    }

    // Hapus file gambar dari server
    if (item.imagePath) {
      const imagePath = path.join(__dirname, "..", item.imagePath);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
        console.log(`🗑️ Image deleted: ${imagePath}`);
      }
    }

    // Hapus item dari database
    await Item.findByIdAndDelete(id);

    console.log(`✅ Item ${id} deleted successfully`);
    res.json({
      msg: "Item berhasil dihapus",
      deletedId: id,
    });
  } catch (err) {
    console.error("❌ Error deleting item:", err);
    res.status(500).json({
      msg: "Gagal menghapus item",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

