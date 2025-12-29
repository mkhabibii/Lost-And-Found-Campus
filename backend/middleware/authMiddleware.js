const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1]; // Ambil token dari header
  if (!token)
    return res.status(401).json({ msg: "Akses ditolak, token tidak ada" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Simpan info user ke request
    next();
  } catch (err) {
    res.status(401).json({ msg: "Token tidak valid" });
  }
};
