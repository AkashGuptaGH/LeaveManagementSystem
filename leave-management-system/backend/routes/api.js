const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const leaveController = require('../controllers/leaveController');
const notificationController = require('../controllers/notificationController');
const systemController = require('../controllers/systemController');
const teamController = require('../controllers/teamController');
const commentController = require('../controllers/commentController');
const documentController = require('../controllers/documentController');
const employeeDetailsController = require('../controllers/employeeDetailsController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

// Auth Routes
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/check-session', authController.checkSession);

// Leave Routes
router.get('/leaves', isAuthenticated, leaveController.getEmployeeLeaves);
router.get('/leaves/all', isAuthenticated, isAdmin, leaveController.getAllLeaves);
router.post('/leaves/apply', isAuthenticated, leaveController.applyLeave);
router.post('/leaves/approve', isAuthenticated, isAdmin, leaveController.approveLeave);
router.post('/leaves/reject', isAuthenticated, isAdmin, leaveController.rejectLeave);
router.get('/stats', isAuthenticated, leaveController.getLeaveStats);
router.get('/stats/admin', isAuthenticated, isAdmin, leaveController.getAdminStats);

// Notification Routes
router.get('/notifications', isAuthenticated, notificationController.getNotifications);
router.post('/notifications/read', isAuthenticated, notificationController.markAsRead);

// System Routes
router.get('/system/leave-types', isAuthenticated, systemController.getLeaveTypes);
router.get('/system/departments', isAuthenticated, systemController.getDepartments);
router.post('/system/restore-leaves', isAuthenticated, isAdmin, systemController.restoreLeaves);

// Team Routes
router.get('/teams', isAuthenticated, teamController.getTeams);

// Comment Routes
router.get('/leaves/:leaveId/comments', isAuthenticated, commentController.getComments);
router.post('/leaves/comments', isAuthenticated, commentController.addComment);

// Document Routes
router.get('/leaves/:leaveId/documents', isAuthenticated, documentController.getDocuments);
router.post('/leaves/documents', isAuthenticated, documentController.uploadDocument);

// Employee Details Routes
router.get('/employee/emergency-contacts', isAuthenticated, employeeDetailsController.getEmergencyContacts);
router.get('/employee/attendance-logs', isAuthenticated, employeeDetailsController.getAttendanceLogs);
router.get('/employee/performance-evaluations', isAuthenticated, employeeDetailsController.getPerformanceEvaluations);

module.exports = router;
