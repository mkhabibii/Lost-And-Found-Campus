const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// Semua routes memerlukan login + admin role
// adminMiddleware sudah handle auth verification, tidak perlu auth middleware lagi
router.use(adminMiddleware);

// User management
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserById);
router.patch('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// Dashboard
router.get('/dashboard', adminController.getDashboardStats);

// Post management
router.get('/posts', adminController.getAllPosts);
router.delete('/posts/:id', adminController.deletePost);

module.exports = router;
