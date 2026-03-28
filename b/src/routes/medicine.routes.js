const router = require('express').Router();
const ctrl = require('../controllers/medicine.controller');
const { protect } = require('../middleware/auth.middleware');

// Public routes (but guarded by validation inside controllers)
router.post('/link', ctrl.linkToPatient);
router.post('/bulk-link', ctrl.bulkLinkToPatient);
router.post('/search', ctrl.searchMedicine);
router.get('/shopkeeper/recent', ctrl.getShopkeeperScans);
router.get('/patient/me', protect, ctrl.getPatientMedicines);
router.put('/:id', ctrl.updateMedicine);

module.exports = router;
