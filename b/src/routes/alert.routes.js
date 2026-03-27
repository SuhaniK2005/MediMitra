const router = require('express').Router();
const ctrl   = require('../controllers/alert.controller');
const { protect, authorise } = require('../middleware/auth.middleware');

router.use(protect);
router.use(authorise('patient', 'guardian'));

// GET  /api/alerts          — list low-stock + expiring medicines
router.get('/', ctrl.getAlerts);

// POST /api/alerts/send     — manually trigger alert for a medicine
router.post('/send', ctrl.sendAlert);

module.exports = router;
