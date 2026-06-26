const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema(
    {

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },

        type: {
            type: String,
            enum: ['claim_approved', 'claim_rejected', 'new_claim', 'item_found', 'report_resolved', 'report_rejected', 'post_removed'],
            required: true,
        },

        title: {
            type: String,
            required: true,
        },

        message: {
            type: String,
            required: true,
        },

        claimId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Claim',
            default: null,
        },

        itemId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Item',
            default: null,
        },

        isRead: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);


NotificationSchema.index({ userId: 1, isRead: 1 });
NotificationSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', NotificationSchema);
