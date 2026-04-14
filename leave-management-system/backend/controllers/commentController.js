const db = require('../config/database');

const getComments = async (req, res) => {
    const { leaveId } = req.params;
    try {
        const [comments] = await db.query(`
            SELECT c.*, u.name as user_name 
            FROM comments c
            JOIN users u ON c.user_id = u.user_id
            WHERE c.leave_id = ? 
            ORDER BY c.created_at ASC
        `, [leaveId]);
        res.json({ success: true, comments });
    } catch (error) {
        console.error('Error fetching comments:', error);
        res.status(500).json({ success: false, message: 'Error fetching comments' });
    }
};

const addComment = async (req, res) => {
    const { leaveId, commentText } = req.body;
    const userId = req.session.userId;
    try {
        await db.query(
            'INSERT INTO comments (leave_id, user_id, comment_text) VALUES (?, ?, ?)',
            [leaveId, userId, commentText]
        );
        res.json({ success: true, message: 'Comment added successfully' });
    } catch (error) {
        console.error('Error adding comment:', error);
        res.status(500).json({ success: false, message: 'Error adding comment' });
    }
};

module.exports = {
    getComments,
    addComment
};
