const Item = require("../models/Item");
const fs = require("fs");
const path = require("path");

exports.createItem = async (req, res) => {
  try {
    const { title, category, status, location, date, description } = req.body;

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

    if (!req.file) {
      return res.status(400).json({
        msg: "Foto barang wajib diupload.",
      });
    }

    const normalizedPath = req.file.path.replace(/\\/g, "/");
    const newItem = new Item({
      title,
      category,
      status,
      location,
      date,
      description: description || "",
      imagePath: normalizedPath,
      userId: req.user.id,
    });

    await newItem.save();

    res.status(201).json(newItem);
  } catch (err) {
    console.error("❌ Error creating item:", err);

    res.status(500).json({
      msg: "Gagal membuat postingan",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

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

exports.updateItemStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ["Hilang", "Ditemukan", "Selesai"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        msg: "Status tidak valid. Pilih: Hilang, Ditemukan, atau Selesai",
      });
    }

    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({ msg: "Item tidak ditemukan" });
    }

    if (item.userId.toString() !== req.user.id) {
      return res.status(403).json({ msg: "Anda tidak memiliki akses untuk mengubah item ini" });
    }

    item.status = status;
    await item.save();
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


exports.deleteItem = async (req, res) => {
  try {
    const { id } = req.params;

    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({ msg: "Item tidak ditemukan" });
    }

    if (item.userId.toString() !== req.user.id) {
      return res.status(403).json({ msg: "Anda tidak memiliki akses untuk menghapus item ini" });
    }

    if (item.imagePath) {
      const imagePath = path.join(__dirname, "..", item.imagePath);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);

      }
    }

    await Item.findByIdAndDelete(id);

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

