const Notification = require('../models/Notification');

// Get my notifications (sorted by newest first)
exports.getMyNotifications = async (req, res) => {
    try {
        const userId = req.user.id;
        console.log(`🔔 Fetching notifications for user: ${userId}`);

        const notifications = await Notification.find({ userId })
            .populate('claimId', 'status itemId')
            .populate('itemId', 'title imagePath')
            .sort({ createdAt: -1 })
            .limit(50); // Limit to 50 most recent notifications

        console.log(`✅ Found ${notifications.length} notifications for user ${userId}`);
        console.log(`📦 Notifications:`, JSON.stringify(notifications, null, 2));

        res.json(notifications);
    } catch (err) {
        console.error('❌ Error get notifications:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

// Get unread notification count
exports.getUnreadCount = async (req, res) => {
    try {
        const userId = req.user.id;

        const count = await Notification.countDocuments({
            userId,
            isRead: false,
        });

        res.json({ count });
    } catch (err) {
        console.error('Error get unread count:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

// Mark single notification as read
exports.markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const notification = await Notification.findById(id);
        if (!notification) {
            return res.status(404).json({ msg: 'Notifikasi tidak ditemukan' });
        }

        // Cek apakah notifikasi milik user ini
        if (notification.userId.toString() !== userId) {
            return res.status(403).json({ msg: 'Anda tidak memiliki akses' });
        }

        notification.isRead = true;
        await notification.save();

        res.json({ msg: 'Notifikasi ditandai sudah dibaca', notification });
    } catch (err) {
        console.error('Error mark as read:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res) => {
    try {
        const userId = req.user.id;

        await Notification.updateMany(
            { userId, isRead: false },
            { isRead: true }
        );

        res.json({ msg: 'Semua notifikasi ditandai sudah dibaca' });
    } catch (err) {
        console.error('Error mark all as read:', err);
        res.status(500).json({ msg: 'Server Error' });
    }
};

// Helper function to create notification (used by other controllers)
exports.createNotification = async ({
    userId,
    type,
    title,
    message,
    claimId = null,
    itemId = null,
}) => {
    try {
        const notification = new Notification({
            userId,
            type,
            title,
            message,
            claimId,
            itemId,
        });

        await notification.save();
        console.log(`✅ Notification created for user ${userId}: ${title}`);
        return notification;
    } catch (err) {
        console.error('❌ Error creating notification:', err);
        return null;
    }
};
