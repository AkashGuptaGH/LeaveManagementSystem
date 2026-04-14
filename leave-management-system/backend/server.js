require('dotenv').config({ path: require('path').join(__dirname, '.env') });

// Import required modules
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const apiRoutes = require('./routes/api');

// Initialize Express application
const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration - allows frontend to make requests to backend
// In production, set specific origin domain for security
app.use(cors({
    origin: process.env.NODE_ENV === 'production' 
        ? 'your-production-url.com' 
        : 'http://localhost:3000',
    credentials: true  // Allow cookies and authentication headers
}));

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded request bodies (form submissions)
app.use(express.urlencoded({ extended: true }));

// Session configuration - manages user login state
app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key',  // Secret key for signing session ID
    resave: false,              // Don't save session if unmodified
    saveUninitialized: false,   // Don't create session until something stored
    cookie: {
        secure: process.env.NODE_ENV === 'production',  // HTTPS only in production
        httpOnly: true,           // Prevent JavaScript access to cookies
        maxAge: 24 * 60 * 60 * 1000  // Session expires after 24 hours
    }
}));

// Serve static files (HTML, CSS, JS) from frontend directory
app.use(express.static(path.join(__dirname, '../frontend')));

// Mount API routes at /api prefix
app.use('/api', apiRoutes);

// Route for login page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Route for dashboard page
app.get('/dashboard.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dashboard.html'));
});

// Global error handler - catches all errors and returns JSON response
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        success: false, 
        message: 'Something went wrong!' 
    });
});

// Start server and listen on specified port
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

/*
 * ADDITIONAL NOTES:
 * 
 * This is the main entry point for the Leave Management System backend.
 * 
 * Key responsibilities:
 * 1. Configure Express middleware (CORS, JSON parsing, sessions)
 * 2. Serve static frontend files
 * 3. Route API requests to appropriate controllers
 * 4. Handle errors gracefully
 * 
 * Security features:
 * - Session-based authentication
 * - HttpOnly cookies prevent XSS attacks
 * - CORS restricts which domains can access the API
 * - Environment variables keep secrets out of code
 * 
 * For production deployment:
 * - Set NODE_ENV=production
 * - Use strong SESSION_SECRET
 * - Configure proper CORS origin
 * - Enable HTTPS (secure cookies)
 * - Set up reverse proxy (Nginx)
 * - Use process manager (PM2)
 */
