const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Alamatnya jadi: /api/auth/register
router.post('/register', authController.register);

module.exports = router;