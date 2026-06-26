const jwt = require('jsonwebtoken');
const User = require('../models/User');


const adminMiddleware = async (req, res, next) => {
    try {

        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({ msg: 'Tidak ada token, akses ditolak' });
        }


        const decoded = jwt.verify(token, process.env.JWT_SECRET);


        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({ msg: 'User tidak ditemukan' });
        }


        if (user.role !== 'admin') {
            return res.status(403).json({ msg: 'Akses ditolak. Hanya admin yang bisa mengakses.' });
        }


        if (user.status !== 'active') {
            return res.status(403).json({ msg: 'Akun admin tidak aktif' });
        }


        req.user = user;
        next();
    } catch (error) {
        console.error('Admin middleware error:', error);
        res.status(401).json({ msg: 'Token tidak valid' });
    }
};

module.exports = adminMiddleware;
