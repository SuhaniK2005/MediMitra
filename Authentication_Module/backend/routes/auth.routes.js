const router = require('express').Router();
const authCtrl = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

// POST /api/auth/send-email-otp
router.post('/send-email-otp', authCtrl.sendEmailOTP);

// POST /api/auth/verify-email-otp
router.post('/verify-email-otp', authCtrl.verifyEmailOTP);

// POST /api/auth/signup
router.post('/signup', authCtrl.signup);

// POST /api/auth/login
router.post('/login', authCtrl.login);

// POST /api/auth/reset-password
router.post('/reset-password', authCtrl.resetPassword);

// GET /api/auth/me
router.get('/me', protect, authCtrl.getMe);

// POST /api/auth/select-role
router.post('/select-role', protect, authCtrl.selectRole);

// POST /api/auth/switch-role
router.post('/switch-role', protect, authCtrl.switchRole);

module.exports = router;
