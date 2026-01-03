const express = require('express');
const router = express.Router();
const claimController = require('../controllers/claimController');
const auth = require('../middleware/authMiddleware');

// Submit new claim
router.post('/', auth, claimController.submitClaim);

// Get all claims for specific item (finder only)
router.get('/item/:itemId', auth, claimController.getClaimsForItem);

// Get my submitted claims
router.get('/my-claims', auth, claimController.getMyClaims);

// Get claim count for item (for badge)
router.get('/item/:itemId/count', auth, claimController.getClaimCount);

// Approve claim
router.patch('/:id/approve', auth, claimController.approveClaim);

// Reject claim
router.patch('/:id/reject', auth, claimController.rejectClaim);

// Get total pending claims count for all user's items (for navigation badge)
router.get('/my-pending-count', auth, claimController.getMyPendingClaimsCount);

module.exports = router;
