const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");



exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Cari user berdasarkan email
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "User tidak ditemukan" });

    // 2. Cek password (membandingkan input dengan password terenkripsi di DB)
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Password salah" });

    // 3. Buat Token JWT
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" } // Token berlaku selama 1 hari
    );

    // 4. Kirim respon balik ke Flutter
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        whatsapp: user.whatsapp,
      },
    });
  } catch (err) {
    res.status(500).send("Server Error");
  }
};

exports.register = async (req, res) => {
  try {
    const { name, email, password, whatsapp } = req.body;

    // 1. Cek apakah user sudah ada
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: "Email sudah terdaftar" });

    // 2. Enkripsi password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Simpan ke database
    user = new User({ name, email, password: hashedPassword, whatsapp });
    await user.save();

    res.status(201).json({ msg: "Registrasi berhasil!" });
  } catch (err) {
    res.status(500).send("Server Error");
  }
};

// Get current user data
exports.getMe = async (req, res) => {
  try {
    // req.user sudah diset oleh middleware auth
    const user = await User.findById(req.user.id).select('-password');

    if (!user) {
      return res.status(404).json({ msg: "User tidak ditemukan" });
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        whatsapp: user.whatsapp,
      }
    });
  } catch (err) {
    console.error("Error in getMe:", err);
    res.status(500).send("Server Error");
  }
};
