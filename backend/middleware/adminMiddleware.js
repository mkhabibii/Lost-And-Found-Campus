const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware untuk memastikan hanya admin yang bisa akses
const adminMiddleware = async (req, res, next) => {
    try {
        // Cek apakah user sudah login (token ada)
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({ msg: 'Tidak ada token, akses ditolak' });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Ambil user dari database
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({ msg: 'User tidak ditemukan' });
        }

        // Cek apakah user adalah admin
        if (user.role !== 'admin') {
            return res.status(403).json({ msg: 'Akses ditolak. Hanya admin yang bisa mengakses.' });
        }

        // Cek apakah akun admin aktif
        if (user.status !== 'active') {
            return res.status(403).json({ msg: 'Akun admin tidak aktif' });
        }

        // Simpan user info ke request untuk dipakai di controller
        req.user = user;
        next();
    } catch (error) {
        console.error('Admin middleware error:', error);
        res.status(401).json({ msg: 'Token tidak valid' });
    }
};

module.exports = adminMiddleware;
