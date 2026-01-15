const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
    reporterId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    reportedItemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Item',
        required: true
    },
    reportedUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        enum: ['Spam', 'Konten Tidak Pantas', 'Informasi Palsu', 'Penipuan', 'Lainnya'],
        required: true
    },
    description: {
        type: String,
        required: true,
        minlength: 20,
        maxlength: 500
    },
    proofImage: {
        type: String // Path ke screenshot bukti (optional)
    },
    status: {
        type: String,
        enum: ['Pending', 'Reviewed', 'Resolved', 'Rejected'],
        default: 'Pending'
    },
    adminNote: {
        type: String // Catatan dari admin saat review
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User' // Admin yang review
    },
    reviewedAt: {
        type: Date
    }
}, { timestamps: true });

// Index untuk query yang sering dipakai
ReportSchema.index({ reporterId: 1, createdAt: -1 });
ReportSchema.index({ status: 1, createdAt: -1 });
ReportSchema.index({ reportedItemId: 1 });

module.exports = mongoose.model('Report', ReportSchema);
