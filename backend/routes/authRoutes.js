const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/authMiddleware');

// Alamatnya : /api/auth/register
router.post('/register', authController.register);
// Alamatnya : /api/auth/login
router.post('/login', authController.login);
// Alamatnya : /api/auth/me (get current user)
router.get('/me', auth, authController.getMe);

module.exports = router;