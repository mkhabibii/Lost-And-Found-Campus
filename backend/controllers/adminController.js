const User = require('../models/User');
const Item = require('../models/Item');
const Report = require('../models/Report');
const Claim = require('../models/Claim');

// Get all users dengan pagination dan filter
exports.getAllUsers = async (req, res) => {
    try {
        const { role, status, search, page = 1, limit = 20 } = req.query;

        // Build filter
        const filter = {};
        if (role && role !== 'All') {
            filter.role = role;
        }
        if (status && status !== 'All') {
            filter.status = status;
        }
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        // Pagination
        const skip = (page - 1) * limit;

        const users = await User.find(filter)
            .select('-password') // Jangan kirim password
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await User.countDocuments(filter);

        res.json({
            users,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit),
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
};

// Get detail user by ID
exports.getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findById(id).select('-password');

        if (!user) {
            return res.status(404).json({ msg: 'User tidak ditemukan' });
        }

        // Get user statistics
        const totalPosts = await Item.countDocuments({ userId: id });
        const totalClaims = await Claim.countDocuments({ claimantId: id });
        const totalReports = await Report.countDocuments({ reporterId: id });
        const reportsReceived = await Report.countDocuments({ reportedUserId: id });

        // Get user's posts
        const posts = await Item.find({ userId: id })
            .sort({ createdAt: -1 })
            .limit(10);

        res.json({
            user,
            statistics: {
                totalPosts,
                totalClaims,
                totalReports,
                reportsReceived
            },
            recentPosts: posts
        });
    } catch (error) {
        console.error('Get user by id error:', error);
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
};

// Update user (role, status, ban)
exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { role, status, banReason } = req.body;

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({ msg: 'User tidak ditemukan' });
        }

        // Cegah admin mengubah role/status diri sendiri
        if (id === req.user._id.toString()) {
            return res.status(400).json({ msg: 'Anda tidak bisa mengubah role/status akun sendiri' });
        }

        // Update fields
        if (role) {
            user.role = role;
        }

        if (status) {
            user.status = status;

            // Jika di-ban, simpan alasan dan tanggal
            if (status === 'banned') {
                user.banReason = banReason || 'Tidak disebutkan';
                user.bannedAt = new Date();
            } else {
                // Jika di-unban, hapus ban info
                user.banReason = null;
                user.bannedAt = null;
            }
        }

        await user.save();

        res.json({
            msg: 'User berhasil diupdate',
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                status: user.status,
                banReason: user.banReason,
                bannedAt: user.bannedAt
            }
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
};

// Delete user (soft delete - ubah status jadi banned)
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({ msg: 'User tidak ditemukan' });
        }

        // Cegah admin menghapus diri sendiri
        if (id === req.user._id.toString()) {
            return res.status(400).json({ msg: 'Anda tidak bisa menghapus akun sendiri' });
        }

        // Soft delete - ubah status jadi banned
        user.status = 'banned';
        user.banReason = 'Akun dihapus oleh admin';
        user.bannedAt = new Date();
        await user.save();

        // Optional: Hard delete
        // await User.findByIdAndDelete(id);

        res.json({ msg: 'User berhasil dihapus' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
};

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
    try {
        // User statistics
        const totalUsers = await User.countDocuments();
        const activeUsers = await User.countDocuments({ status: 'active' });
        const bannedUsers = await User.countDocuments({ status: 'banned' });
        const adminUsers = await User.countDocuments({ role: 'admin' });

        // Post statistics
        const totalPosts = await Item.countDocuments();
        const lostPosts = await Item.countDocuments({ status: 'Hilang' });
        const foundPosts = await Item.countDocuments({ status: 'Ditemukan' });
        const completedPosts = await Item.countDocuments({ status: 'Selesai' });

        // Report statistics
        const totalReports = await Report.countDocuments();
        const pendingReports = await Report.countDocuments({ status: 'Pending' });
        const reviewedReports = await Report.countDocuments({ status: 'Reviewed' });
        const resolvedReports = await Report.countDocuments({ status: 'Resolved' });
        const rejectedReports = await Report.countDocuments({ status: 'Rejected' });

        // Claim statistics
        const totalClaims = await Claim.countDocuments();
        const pendingClaims = await Claim.countDocuments({ status: 'Pending' });
        const approvedClaims = await Claim.countDocuments({ status: 'Disetujui' });
        const rejectedClaims = await Claim.countDocuments({ status: 'Ditolak' });

        // Posts by category
        const postsByCategory = await Item.aggregate([
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { count: -1 }
            }
        ]);

        // Reports by category
        const reportsByCategory = await Report.aggregate([
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { count: -1 }
            }
        ]);

        // Recent activity (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const recentUsers = await User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });
        const recentPosts = await Item.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });
        const recentReports = await Report.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });

        res.json({
            users: {
                total: totalUsers,
                active: activeUsers,
                banned: bannedUsers,
                admin: adminUsers,
                recent: recentUsers
            },
            posts: {
                total: totalPosts,
                lost: lostPosts,
                found: foundPosts,
                completed: completedPosts,
                recent: recentPosts,
                byCategory: postsByCategory
            },
            reports: {
                total: totalReports,
                pending: pendingReports,
                reviewed: reviewedReports,
                resolved: resolvedReports,
                rejected: rejectedReports,
                recent: recentReports,
                byCategory: reportsByCategory
            },
            claims: {
                total: totalClaims,
                pending: pendingClaims,
                approved: approvedClaims,
                rejected: rejectedClaims
            }
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
};

// Get all posts (termasuk yang selesai)
exports.getAllPosts = async (req, res) => {
    try {
        const { status, category, search, page = 1, limit = 20 } = req.query;

        // Build filter
        const filter = {};
        if (status && status !== 'All') {
            filter.status = status;
        }
        if (category && category !== 'All') {
            filter.category = category;
        }
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { location: { $regex: search, $options: 'i' } }
            ];
        }

        // Pagination
        const skip = (page - 1) * limit;

        const posts = await Item.find(filter)
            .populate('userId', 'name email whatsapp')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        // Get report count for each post
        const postsWithReportCount = await Promise.all(
            posts.map(async (post) => {
                const reportCount = await Report.countDocuments({ reportedItemId: post._id });
                return {
                    ...post.toObject(),
                    reportCount
                };
            })
        );

        const total = await Item.countDocuments(filter);

        res.json({
            posts: postsWithReportCount,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit),
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get all posts error:', error);
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
};

// Delete post
exports.deletePost = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        const post = await Item.findById(id).populate('userId', 'name email');

        if (!post) {
            return res.status(404).json({ msg: 'Postingan tidak ditemukan' });
        }

        // Kirim notifikasi ke pemilik post
        const Notification = require('../models/Notification');
        await Notification.create({
            userId: post.userId._id,
            type: 'post_removed',
            title: 'Postingan Dihapus oleh Admin',
            message: `Postingan "${post.title}" telah dihapus oleh admin. Alasan: ${reason || 'Tidak disebutkan'}`,
            relatedId: post._id
        });

        // Hapus post
        await Item.findByIdAndDelete(id);

        res.json({ msg: 'Postingan berhasil dihapus' });
    } catch (error) {
        console.error('Delete post error:', error);
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
};
