const bcrypt = require('bcrypt');
const db = require('../config/database');

const login = async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Username and password are required' 
        });
    }

    try {
        const [users] = await db.query(`
            SELECT u.*, r.role_name as role 
            FROM users u 
            LEFT JOIN roles r ON u.role_id = r.role_id 
            WHERE u.user_id = ?`,
            [username.toUpperCase()]
        );

        if (users.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid username or password' 
            });
        }

        const user = users[0];
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid username or password' 
            });
        }

        req.session.userId = user.user_id;
        req.session.role = user.role;
        req.session.name = user.name;

        await db.query(
            'INSERT INTO audit_log (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)',
            [user.user_id, 'LOGIN', 'User logged in successfully', req.ip]
        );

        res.json({
            success: true,
            message: "Login successful",
            redirect: `/dashboard.html?id=${user.user_id}`,
            user: {
                id: user.user_id,
                name: user.name,
                email: user.email,
                department: user.department,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during login' 
        });
    }
};

const logout = async (req, res) => {
    const userId = req.session.userId;

    if (userId) {
        await db.query(
            'INSERT INTO audit_log (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)',
            [userId, 'LOGOUT', 'User logged out', req.ip]
        );
    }

    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ 
                success: false, 
                message: 'Error during logout' 
            });
        }
        res.json({ success: true });
    });
};

const checkSession = (req, res) => {
    if (req.session.userId) {
        res.json({
            authenticated: true,
            user: {
                id: req.session.userId,
                name: req.session.name,
                role: req.session.role
            }
        });
    } else {
        res.json({ authenticated: false });
    }
};

module.exports = { login, logout, checkSession };
