const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema(
    {
        // User yang menerima notifikasi
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        // Tipe notifikasi
        type: {
            type: String,
            enum: ['claim_approved', 'claim_rejected', 'new_claim', 'item_found'],
            required: true,
        },
        // Judul notifikasi
        title: {
            type: String,
            required: true,
        },
        // Pesan notifikasi
        message: {
            type: String,
            required: true,
        },
        // Reference ke claim (jika ada)
        claimId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Claim',
            default: null,
        },
        // Reference ke item (jika ada)
        itemId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Item',
            default: null,
        },
        // Status sudah dibaca atau belum
        isRead: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

// Index untuk query yang sering dipakai
NotificationSchema.index({ userId: 1, isRead: 1 });
NotificationSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', NotificationSchema);
