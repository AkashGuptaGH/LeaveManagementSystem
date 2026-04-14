const db = require('../config/database');

const getTeams = async (req, res) => {
    try {
        const [teams] = await db.query(`
            SELECT t.*, d.dept_name, u.name as manager_name 
            FROM teams t
            LEFT JOIN departments d ON t.dept_id = d.dept_id
            LEFT JOIN users u ON t.manager_id = u.user_id
        `);
        res.json({ success: true, teams });
    } catch (error) {
        console.error('Error fetching teams:', error);
        res.status(500).json({ success: false, message: 'Error fetching teams' });
    }
};

module.exports = {
    getTeams
};
