const db = require('../config/database');

const getLeaveTypes = async (req, res) => {
    try {
        const [types] = await db.query('SELECT * FROM leave_types');
        res.json({ success: true, leaveTypes: types });
    } catch (error) {
        console.error('Error fetching leave types:', error);
        res.status(500).json({ success: false, message: 'Error fetching leave types' });
    }
};

const getDepartments = async (req, res) => {
    try {
        const [departments] = await db.query('SELECT * FROM departments');
        res.json({ success: true, departments });
    } catch (error) {
        console.error('Error fetching departments:', error);
        res.status(500).json({ success: false, message: 'Error fetching departments' });
    }
};

const restoreLeaves = async (req, res) => {
    try {
        const [result] = await db.query('UPDATE users SET annual_leave_balance = 20 WHERE role_id != 1');
        
        await db.query('INSERT INTO audit_log (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)', [
            req.session.userId,
            'RESET_LEAVES',
            `Restored 20-day leave balance for all standard employees. Total updated: ${result.affectedRows}`,
            req.ip
        ]);

        res.json({ success: true, message: 'All standard employee leave balances reset to 20 days successfully.' });
    } catch (error) {
        console.error('Error restoring leaves:', error);
        res.status(500).json({ success: false, message: 'Error mapping database restore.' });
    }
};

module.exports = {
    getLeaveTypes,
    getDepartments,
    restoreLeaves
};
