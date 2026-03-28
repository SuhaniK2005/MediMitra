const ScanLog  = require('../models/ScanLog.model');
const Medicine = require('../models/Medicine.model');
const { emitScanComplete } = require('../services/socket.service');
const { extractMedicineFromImage } = require('../ai/groq');


// GET /api/scan?patientId=xxx
exports.getScanLogs = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.patientId) filter.patient = req.query.patientId;

    const logs = await ScanLog.find(filter)
      .populate('patient', 'name phone')
      .populate('medicine', 'name expiryDate stockCount')
      .sort({ scannedAt: -1 })
      .limit(50);

    res.json({ count: logs.length, logs });
  } catch (err) {
    next(err);
  }
};

/**
 * Extract medicine details from an image.
 * POST /api/scan/image
 */
exports.extractMedicineDetails = async (req, res, next) => {
  try {
    console.log('[ScanController] Extraction request received', { hasFile: !!req.file });
    if (!req.file) {
      return res.status(400).json({ message: 'Medicine image is required' });
    }

    // Call Groq extract function (aliased as extractMedicineFromImage)
    const result = await extractMedicineFromImage(req.file.buffer, req.file.mimetype);

    // Date parsing helper for MM/YYYY or similar
    let parsedExpiry = null;
    if (result.expiryDate) {
      // Try standard parse
      let d = new Date(result.expiryDate);
      if (isNaN(d.getTime())) {
        // Try MM/YYYY
        const parts = result.expiryDate.split(/[\/\-]/);
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
          // Assume MM/YYYY -> set to 1st of month (YYYY, MM-1, 1)
          d = new Date(parts[1], parseInt(parts[0]) - 1, 1);
        }
      }
      if (!isNaN(d.getTime())) parsedExpiry = d;
    }

    // Default if parsing failed
    if (!parsedExpiry) {
      parsedExpiry = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // +1 year
    }

    let medicine = null;
    try {
      medicine = await Medicine.create({
        name: result.medicineName || 'Unknown Medicine',
        genericName: result.genericName,
        manufacturer: result.manufacturer,
        batchNumber: result.batchNumber,
        expiryDate: parsedExpiry,
        patient: '000000000000000000000000',
        addedBy: req.user?._id
      });
    } catch (dbErr) {
      console.warn('[ScanController] DB Save Warning (Validation?):', dbErr.message);
      // We still return success:true so the user sees the AI result in the UI
    }

    res.json({
      success: true,
      result,
      medicine
    });
  } catch (err) {
    console.error('[ScanController] Error:', err.message);
    next(err);
  }
};


// POST /api/scan  — create a scan log entry
exports.createScanLog = async (req, res, next) => {
  try {
    const { patientId, scanType, rawData } = req.body;

    if (!patientId || !scanType) {
      return res.status(400).json({ message: 'patientId and scanType are required' });
    }

    const scanLog = await ScanLog.create({
      patient: patientId,
      scanType,
      rawData,
      result: rawData, // for now
    });

    // Real-time event
    emitScanComplete(patientId, {
      scanLogId: scanLog._id,
      scanType,
      result: rawData,
    });

    res.status(201).json(scanLog);
  } catch (err) {
    next(err);
  }
};

// GET /api/scan/:id  — single scan log
exports.getScanLog = async (req, res, next) => {
  try {
    const log = await ScanLog.findById(req.params.id)
      .populate('patient', 'name')
      .populate('medicine');
    if (!log) return res.status(404).json({ message: 'Scan log not found' });
    res.json(log);
  } catch (err) {
    next(err);
  }
};

