const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const auth = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// User routes (perlu login)
router.post('/', auth, reportController.createReport);
router.get('/my-reports', auth, reportController.getMyReports);

// Admin routes (perlu login + admin)
router.get('/', auth, adminMiddleware, reportController.getAllReports);
router.get('/:id', auth, reportController.getReportById);
router.patch('/:id/status', auth, adminMiddleware, reportController.updateReportStatus);
router.delete('/:id', auth, adminMiddleware, reportController.deleteReport);

module.exports = router;
