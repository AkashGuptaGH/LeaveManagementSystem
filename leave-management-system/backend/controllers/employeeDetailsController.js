const db = require('../config/database');

const getEmergencyContacts = async (req, res) => {
    const userId = req.session.userId;
    try {
        const [contacts] = await db.query('SELECT * FROM emergency_contacts WHERE user_id = ?', [userId]);
        res.json({ success: true, contacts });
    } catch (error) {
        console.error('Error fetching emergency contacts:', error);
        res.status(500).json({ success: false, message: 'Error fetching emergency contacts' });
    }
};

const getAttendanceLogs = async (req, res) => {
    const userId = req.session.userId;
    try {
        const [logs] = await db.query('SELECT * FROM attendance_logs WHERE user_id = ? ORDER BY log_date DESC', [userId]);
        res.json({ success: true, logs });
    } catch (error) {
        console.error('Error fetching attendance logs:', error);
        res.status(500).json({ success: false, message: 'Error fetching attendance logs' });
    }
};

const getPerformanceEvaluations = async (req, res) => {
    const userId = req.session.userId;
    try {
        const [evals] = await db.query(`
            SELECT p.*, u.name as reviewer_name 
            FROM performance_evaluations p
            JOIN users u ON p.reviewer_id = u.user_id
            WHERE p.user_id = ? 
            ORDER BY p.eval_date DESC
        `, [userId]);
        res.json({ success: true, evaluations: evals });
    } catch (error) {
        console.error('Error fetching performance evaluations:', error);
        res.status(500).json({ success: false, message: 'Error fetching performance evaluations' });
    }
};

module.exports = {
    getEmergencyContacts,
    getAttendanceLogs,
    getPerformanceEvaluations
};
