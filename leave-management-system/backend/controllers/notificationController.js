const db = require('../config/database');

const getNotifications = async (req, res) => {
    const userId = req.session.userId;
    try {
        const [notifications] = await db.query(
            'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );
        res.json({ success: true, notifications });
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ success: false, message: 'Error fetching notifications' });
    }
};

const markAsRead = async (req, res) => {
    const { notifId } = req.body;
    const userId = req.session.userId;
    try {
        await db.query(
            'UPDATE notifications SET is_read = TRUE WHERE notif_id = ? AND user_id = ?',
            [notifId, userId]
        );
        res.json({ success: true, message: 'Notification marked as read' });
    } catch (error) {
        console.error('Error updating notification:', error);
        res.status(500).json({ success: false, message: 'Error updating notification' });
    }
};

module.exports = {
    getNotifications,
    markAsRead
};
