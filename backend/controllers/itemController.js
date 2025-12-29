const Item = require("../models/Item");

exports.createItem = async (req, res) => {
  try {
    const { title, category, status, location, date, description } = req.body;

    const newItem = new Item({
      title,
      category,
      status,
      location,
      date,
      description,
      imagePath: req.file ? req.file.path : null, // Ambil path dari multer
      userId: req.user.id, // Dari middleware auth
    });

    await newItem.save();
    res.status(201).json(newItem);
  } catch (err) {
    res.status(500).send("Gagal membuat postingan");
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
