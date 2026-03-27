const router = require('express').Router();
const ctrl   = require('../controllers/scan.controller');
const { protect, authorise } = require('../middleware/auth.middleware');

router.use(protect);
router.use(authorise('shopkeeper'));

// GET  /api/scan           — list scan logs (filter by ?patientId=)
// POST /api/scan           — create scan log
router.route('/').get(ctrl.getScanLogs).post(ctrl.createScanLog);

// GET  /api/scan/:id       — single scan log
router.get('/:id', ctrl.getScanLog);

module.exports = router;
