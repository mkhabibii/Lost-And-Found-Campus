const mongoose = require('mongoose');

const ClaimSchema = new mongoose.Schema(
    {
        itemId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Item',
            required: true,
        },
        claimerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        claimerName: {
            type: String,
            required: true,
        },
        claimerWhatsapp: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
            minlength: 50,
        },
        proofImage: {
            type: String,
            default: null,
        },
        lastSeenLocation: {
            type: String,
            default: '',
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
        },
        rejectionReason: {
            type: String,
            default: null,
        },
        attemptNumber: {
            type: Number,
            default: 1,
        },
        previousClaimId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Claim',
            default: null,
        },
        finderResponse: {
            type: String,
            default: null,
        },
    },
    { timestamps: true }
);

// Index untuk query yang sering dipakai
ClaimSchema.index({ itemId: 1, claimerId: 1 });
ClaimSchema.index({ status: 1 });

module.exports = mongoose.model('Claim', ClaimSchema);
