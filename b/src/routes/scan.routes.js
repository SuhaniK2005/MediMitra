const router = require('express').Router();
const multer = require('multer');
const ctrl   = require('../controllers/scan.controller');
const { protect } = require('../middleware/auth.middleware');

// Configure multer for memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 } // 15MB limit
});

// router.use(protect);


// GET  /api/scan           — list scan logs (filter by ?patientId=)
// POST /api/scan           — create scan log
router.route('/').get(ctrl.getScanLogs).post(ctrl.createScanLog);

// POST /api/scan/image     — AI extract medicine details from photo
router.post('/image', upload.single('image'), ctrl.extractMedicineDetails);

// GET  /api/scan/:id       — single scan log
router.get('/:id', ctrl.getScanLog);

module.exports = router;

