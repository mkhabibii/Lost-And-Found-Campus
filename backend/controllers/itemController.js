const Item = require("../models/Item");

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
      .populate("userId", "name")
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).send("Gagal mengambil data");
  }
};
