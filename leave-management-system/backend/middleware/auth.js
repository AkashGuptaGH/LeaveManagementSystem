const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.userId) {
        return next();
    }
    res.status(401).json({ 
        success: false, 
        message: 'Authentication required' 
    });
};

const isAdmin = (req, res, next) => {
    if (req.session && req.session.role === 'admin') {
        return next();
    }
    res.status(403).json({ 
        success: false, 
        message: 'Admin access required' 
    });
};

module.exports = { isAuthenticated, isAdmin };
