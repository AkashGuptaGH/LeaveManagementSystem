const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const leaveController = require('../controllers/leaveController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/check-session', authController.checkSession);

router.get('/leaves', isAuthenticated, leaveController.getEmployeeLeaves);
router.get('/leaves/all', isAuthenticated, isAdmin, leaveController.getAllLeaves);
router.post('/leaves/apply', isAuthenticated, leaveController.applyLeave);
router.post('/leaves/approve', isAuthenticated, isAdmin, leaveController.approveLeave);
router.post('/leaves/reject', isAuthenticated, isAdmin, leaveController.rejectLeave);
router.get('/stats', isAuthenticated, leaveController.getLeaveStats);
router.get('/stats/admin', isAuthenticated, isAdmin, leaveController.getAdminStats);

module.exports = router;
