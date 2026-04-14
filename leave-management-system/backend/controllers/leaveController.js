const db = require('../config/database');

const getEmployeeLeaves = async (req, res) => {
    const userId = req.session.userId;

    try {
        const [leaves] = await db.query(`
            SELECT la.*, lt.type_name as leave_type 
            FROM leave_applications la
            JOIN leave_types lt ON la.leave_type_id = lt.leave_type_id
            WHERE la.user_id = ? 
            ORDER BY la.applied_date DESC
        `, [userId]);

        res.json({ success: true, leaves });
    } catch (error) {
        console.error('Error fetching leaves:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching leave applications' 
        });
    }
};

const getAllLeaves = async (req, res) => {
    try {
        const [leaves] = await db.query(`
            SELECT la.*, u.name, d.dept_name as department, lt.type_name as leave_type 
            FROM leave_applications la
            JOIN users u ON la.user_id = u.user_id
            LEFT JOIN departments d ON u.dept_id = d.dept_id
            JOIN leave_types lt ON la.leave_type_id = lt.leave_type_id
            ORDER BY la.applied_date DESC
        `);

        res.json({ success: true, leaves });
    } catch (error) {
        console.error('Error fetching all leaves:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching leave applications' 
        });
    }
};

const applyLeave = async (req, res) => {
    const userId = req.session.userId;
    const { leaveType, startDate, endDate, reason, totalDays } = req.body;

    if (!leaveType || !startDate || !endDate || !reason || !totalDays) {
        return res.status(400).json({ 
            success: false, 
            message: 'All fields are required' 
        });
    }

    try {
        const [user] = await db.query(
            'SELECT annual_leave_balance FROM users WHERE user_id = ?',
            [userId]
        );

        if (user[0].annual_leave_balance < totalDays) {
            return res.status(400).json({ 
                success: false, 
                message: 'Insufficient leave balance' 
            });
        }

        const appliedDate = new Date().toISOString().split('T')[0];

        const [result] = await db.query(
            `INSERT INTO leave_applications 
            (user_id, leave_type_id, start_date, end_date, total_days, reason, applied_date) 
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [userId, leaveType, startDate, endDate, totalDays, reason, appliedDate]
        );

        await db.query(
            'INSERT INTO audit_log (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)',
            [userId, 'LEAVE_APPLY', `Applied for ${leaveType} leave (${totalDays} days)`, req.ip]
        );

        res.json({ 
            success: true, 
            message: 'Leave application submitted successfully',
            leaveId: result.insertId 
        });
    } catch (error) {
        console.error('Error applying leave:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error submitting leave application' 
        });
    }
};

const approveLeave = async (req, res) => {
    const adminId = req.session.userId;
    const { leaveId } = req.body;

    if (req.session.role !== 'admin') {
        return res.status(403).json({ 
            success: false, 
            message: 'Unauthorized access' 
        });
    }

    try {
        const [leaves] = await db.query(
            'SELECT * FROM leave_applications WHERE leave_id = ?',
            [leaveId]
        );

        if (leaves.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Leave application not found' 
            });
        }

        const leave = leaves[0];
        const reviewedDate = new Date().toISOString().split('T')[0];

        const [user] = await db.query(
            'SELECT annual_leave_balance FROM users WHERE user_id = ?',
            [leave.user_id]
        );

        const balanceBefore = user[0].annual_leave_balance;
        const balanceAfter = balanceBefore - leave.total_days;

        await db.query('START TRANSACTION');

        await db.query(
            `UPDATE leave_applications 
            SET status = 'approved', reviewed_by = ?, reviewed_date = ? 
            WHERE leave_id = ?`,
            [adminId, reviewedDate, leaveId]
        );

        await db.query(
            'UPDATE users SET annual_leave_balance = ? WHERE user_id = ?',
            [balanceAfter, leave.user_id]
        );

        await db.query(
            `INSERT INTO leave_balance_history 
            (user_id, leave_id, days_deducted, balance_before, balance_after) 
            VALUES (?, ?, ?, ?, ?)`,
            [leave.user_id, leaveId, leave.total_days, balanceBefore, balanceAfter]
        );

        await db.query(
            'INSERT INTO audit_log (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)',
            [adminId, 'LEAVE_APPROVE', `Approved leave ID ${leaveId} for ${leave.user_id}`, req.ip]
        );

        await db.query('COMMIT');

        res.json({ 
            success: true, 
            message: 'Leave approved successfully' 
        });
    } catch (error) {
        await db.query('ROLLBACK');
        console.error('Error approving leave:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error approving leave application' 
        });
    }
};

const rejectLeave = async (req, res) => {
    const adminId = req.session.userId;
    const { leaveId, rejectionReason } = req.body;

    if (req.session.role !== 'admin') {
        return res.status(403).json({ 
            success: false, 
            message: 'Unauthorized access' 
        });
    }

    if (!rejectionReason) {
        return res.status(400).json({ 
            success: false, 
            message: 'Rejection reason is required' 
        });
    }

    try {
        const [leaves] = await db.query(
            'SELECT user_id FROM leave_applications WHERE leave_id = ?',
            [leaveId]
        );

        if (leaves.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Leave application not found' 
            });
        }

        const reviewedDate = new Date().toISOString().split('T')[0];

        await db.query(
            `UPDATE leave_applications 
            SET status = 'rejected', reviewed_by = ?, reviewed_date = ?, rejection_reason = ? 
            WHERE leave_id = ?`,
            [adminId, reviewedDate, rejectionReason, leaveId]
        );

        await db.query(
            'INSERT INTO audit_log (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)',
            [adminId, 'LEAVE_REJECT', `Rejected leave ID ${leaveId} for ${leaves[0].user_id}`, req.ip]
        );

        res.json({ 
            success: true, 
            message: 'Leave rejected successfully' 
        });
    } catch (error) {
        console.error('Error rejecting leave:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error rejecting leave application' 
        });
    }
};

const getLeaveStats = async (req, res) => {
    const userId = req.session.userId;

    try {
        const [stats] = await db.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
                SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
                SUM(CASE WHEN status = 'approved' THEN total_days ELSE 0 END) as used_days
            FROM leave_applications 
            WHERE user_id = ?
        `, [userId]);

        const [user] = await db.query(
            'SELECT annual_leave_balance FROM users WHERE user_id = ?',
            [userId]
        );

        res.json({
            success: true,
            stats: {
                total: stats[0].total || 0,
                pending: stats[0].pending || 0,
                approved: stats[0].approved || 0,
                rejected: stats[0].rejected || 0,
                usedDays: stats[0].used_days || 0,
                balanceDays: user[0].annual_leave_balance || 20
            }
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching statistics' 
        });
    }
};

const getAdminStats = async (req, res) => {
    try {
        const [leaveStats] = await db.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
                SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected
            FROM leave_applications
        `);

        const [onLeaveToday] = await db.query(`
            SELECT COUNT(*) as count 
            FROM leave_applications 
            WHERE status = 'approved' 
            AND CURDATE() BETWEEN start_date AND end_date
        `);

        const [employeeCount] = await db.query(
            "SELECT COUNT(*) as count FROM users WHERE role_id = 2"
        );
        
        const [teamAvailability] = await db.query(`
            SELECT 
                d.dept_name,
                COUNT(DISTINCT u.user_id) as total_users,
                COUNT(DISTINCT la.user_id) as users_on_leave
            FROM departments d
            LEFT JOIN users u ON d.dept_id = u.dept_id
            LEFT JOIN leave_applications la ON u.user_id = la.user_id 
                AND la.status = 'approved' 
                AND CURDATE() BETWEEN la.start_date AND la.end_date
            GROUP BY d.dept_id, d.dept_name
        `);

        res.json({
            success: true,
            stats: {
                totalLeaves: leaveStats[0].total || 0,
                pendingLeaves: leaveStats[0].pending || 0,
                approvedLeaves: leaveStats[0].approved || 0,
                rejectedLeaves: leaveStats[0].rejected || 0,
                onLeaveToday: onLeaveToday[0].count || 0,
                totalEmployees: employeeCount[0].count || 0
            },
            teamAvailability
        });
    } catch (error) {
        console.error('Error fetching admin stats:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching statistics' 
        });
    }
};

module.exports = {
    getEmployeeLeaves,
    getAllLeaves,
    applyLeave,
    approveLeave,
    rejectLeave,
    getLeaveStats,
    getAdminStats
};
