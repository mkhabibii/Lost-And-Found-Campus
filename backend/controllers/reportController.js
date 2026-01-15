const Report = require('../models/Report');
const Item = require('../models/Item');
const User = require('../models/User');
const Notification = require('../models/Notification');

// User membuat laporan baru
exports.createReport = async (req, res) => {
    try {
        const { reportedItemId, category, description, proofImage } = req.body;
        const reporterId = req.user._id;

        // Validasi input
        if (!reportedItemId || !category || !description) {
            return res.status(400).json({ msg: 'Semua field wajib diisi' });
        }

        // Validasi panjang deskripsi
        if (description.length < 20 || description.length > 500) {
            return res.status(400).json({ msg: 'Deskripsi harus antara 20-500 karakter' });
        }

        // Cek apakah item exists
        const item = await Item.findById(reportedItemId);
        if (!item) {
            return res.status(404).json({ msg: 'Postingan tidak ditemukan' });
        }

        // Cek apakah user melaporkan postingan sendiri
        if (item.userId.toString() === reporterId.toString()) {
            return res.status(400).json({ msg: 'Anda tidak bisa melaporkan postingan sendiri' });
        }

        // Cek apakah user sudah pernah melaporkan item ini
        const existingReport = await Report.findOne({
            reporterId,
            reportedItemId
        });

        if (existingReport) {
            return res.status(400).json({ msg: 'Anda sudah melaporkan postingan ini sebelumnya' });
        }

        // Buat report baru
        const report = new Report({
            reporterId,
            reportedItemId,
            reportedUserId: item.userId,
            category,
            description,
            proofImage: proofImage || null,
            status: 'Pending'
        });

        await report.save();

        // Kirim notifikasi ke admin (optional - bisa diimplementasi nanti)
        // TODO: Implement admin notification

        res.status(201).json({
            msg: 'Laporan berhasil dikirim',
            report
        });
    } catch (error) {
        console.error('Create report error:', error);
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
};

// User melihat laporan yang pernah dibuat
exports.getMyReports = async (req, res) => {
    try {
        const reporterId = req.user._id;

        const reports = await Report.find({ reporterId })
            .populate('reportedItemId', 'title imagePath status category')
            .populate('reportedUserId', 'name email')
            .populate('reviewedBy', 'name email')
            .sort({ createdAt: -1 });

        res.json(reports);
    } catch (error) {
        console.error('Get my reports error:', error);
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
};

// Admin melihat semua laporan (with filters)
exports.getAllReports = async (req, res) => {
    try {
        const { status, category, page = 1, limit = 20 } = req.query;

        // Build filter
        const filter = {};
        if (status && status !== 'All') {
            filter.status = status;
        }
        if (category && category !== 'All') {
            filter.category = category;
        }

        // Pagination
        const skip = (page - 1) * limit;

        const reports = await Report.find(filter)
            .populate('reporterId', 'name email whatsapp')
            .populate('reportedItemId', 'title description imagePath status category location')
            .populate('reportedUserId', 'name email whatsapp status')
            .populate('reviewedBy', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Report.countDocuments(filter);

        res.json({
            reports,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit),
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get all reports error:', error);
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
};

// Get detail satu laporan
exports.getReportById = async (req, res) => {
    try {
        const { id } = req.params;

        const report = await Report.findById(id)
            .populate('reporterId', 'name email whatsapp')
            .populate('reportedItemId')
            .populate('reportedUserId', 'name email whatsapp status')
            .populate('reviewedBy', 'name email');

        if (!report) {
            return res.status(404).json({ msg: 'Laporan tidak ditemukan' });
        }

        res.json(report);
    } catch (error) {
        console.error('Get report by id error:', error);
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
};

// Admin update status laporan
exports.updateReportStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, adminNote, action } = req.body;
        const adminId = req.user._id;

        // Validasi status
        const validStatuses = ['Pending', 'Reviewed', 'Resolved', 'Rejected'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ msg: 'Status tidak valid' });
        }

        const report = await Report.findById(id)
            .populate('reportedItemId')
            .populate('reporterId', 'name email')
            .populate('reportedUserId', 'name email');

        if (!report) {
            return res.status(404).json({ msg: 'Laporan tidak ditemukan' });
        }

        // Update report
        report.status = status;
        report.adminNote = adminNote || report.adminNote;
        report.reviewedBy = adminId;
        report.reviewedAt = new Date();

        // Jika status Resolved dan action adalah delete_post
        if (status === 'Resolved' && action === 'delete_post') {
            // Hapus postingan yang dilaporkan
            await Item.findByIdAndDelete(report.reportedItemId._id);

            // Kirim notifikasi ke pelapor
            await Notification.create({
                userId: report.reporterId._id,
                type: 'report_resolved',
                title: 'Laporan Anda Ditindaklanjuti',
                message: `Laporan Anda tentang "${report.reportedItemId.title}" telah ditindaklanjuti. Postingan telah dihapus.`,
                relatedId: report._id
            });

            // Kirim notifikasi ke reported user
            await Notification.create({
                userId: report.reportedUserId._id,
                type: 'post_removed',
                title: 'Postingan Anda Dihapus',
                message: `Postingan "${report.reportedItemId.title}" telah dihapus karena melanggar kebijakan. Alasan: ${adminNote || 'Tidak disebutkan'}`,
                relatedId: report._id
            });
        }

        // Jika status Rejected
        if (status === 'Rejected') {
            // Kirim notifikasi ke pelapor
            await Notification.create({
                userId: report.reporterId._id,
                type: 'report_rejected',
                title: 'Laporan Ditolak',
                message: `Laporan Anda tentang "${report.reportedItemId.title}" ditolak. ${adminNote || ''}`,
                relatedId: report._id
            });
        }

        await report.save();

        res.json({
            msg: 'Status laporan berhasil diupdate',
            report
        });
    } catch (error) {
        console.error('Update report status error:', error);
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
};

// Admin hapus laporan
exports.deleteReport = async (req, res) => {
    try {
        const { id } = req.params;

        const report = await Report.findByIdAndDelete(id);

        if (!report) {
            return res.status(404).json({ msg: 'Laporan tidak ditemukan' });
        }

        res.json({ msg: 'Laporan berhasil dihapus' });
    } catch (error) {
        console.error('Delete report error:', error);
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
};
