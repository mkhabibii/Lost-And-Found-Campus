const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  whatsapp: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' }, // Role admin/user
  isVerified: { type: Boolean, default: false } // Untuk fitur email verification nanti
}, { timestamps: true }); // Menambahkan tanggal input otomatis

module.exports = mongoose.model('User', UserSchema);