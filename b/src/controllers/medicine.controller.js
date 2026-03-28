const Medicine = require('../models/Medicine.model');
const User = require('../models/User.model');

/**
 * Link a medicine to a patient via phone number.
 * POST /api/medicines/link
 */
exports.linkToPatient = async (req, res, next) => {
  try {
    const { medicineId, patientPhone } = req.body;

    if (!medicineId || !patientPhone) {
      return res.status(400).json({ message: 'medicineId and patientPhone are required' });
    }

    // Find user by phone
    const patientUser = await User.findOne({ phone: patientPhone });
    if (!patientUser) {
      return res.status(404).json({ message: 'Patient not found with this phone number' });
    }

    // Assign patient role if it doesn't already exist
    if (!patientUser.roles.includes('patient')) {
      patientUser.roles.push('patient');
      await patientUser.save();
    }

    // Update medicine with patient ID
    const med = await Medicine.findByIdAndUpdate(
      medicineId,
      { patient: patientUser._id },
      { new: true }
    );

    if (!med) {
      return res.status(404).json({ message: 'Medicine not found' });
    }

    res.json({ success: true, message: 'Medicine linked to patient successfully', medicine: med });
  } catch (err) {
    next(err);
  }
};

/**
 * Link multiple medicines to a patient via phone number and optionally add prescription.
 * POST /api/medicines/bulk-link
 */
exports.bulkLinkToPatient = async (req, res, next) => {
  try {
    const { medicineIds, patientPhone, prescriptionBase64 } = req.body;

    if (!medicineIds || !Array.isArray(medicineIds) || !patientPhone) {
      return res.status(400).json({ message: 'medicineIds (array) and patientPhone are required' });
    }

    // Find user by phone
    let patientUser = await User.findOne({ phone: patientPhone });
    if (!patientUser) {
      // Auto create a shadow patient user so linking doesn't fail
      patientUser = await User.create({
        phone: patientPhone,
        email: `patient_${patientPhone}_${Date.now()}@temp.medimitra.com`,
        roles: ['patient'],
        name: 'New Patient',
        isVerified: false
      });
    }

    // Assign patient role if it doesn't already exist
    if (!patientUser.roles.includes('patient')) {
      patientUser.roles.push('patient');
      await patientUser.save();
    }

    // Update medicines with patient ID & prescriptionUrl
    const updateData = { patient: patientUser._id };
    if (prescriptionBase64) {
      updateData.prescriptionUrl = prescriptionBase64;
    }

    await Medicine.updateMany(
      { _id: { $in: medicineIds } },
      { $set: updateData }
    );

    res.json({ success: true, message: `${medicineIds.length} medicine(s) linked to patient successfully` });
  } catch (err) {
    next(err);
  }
};

/**
 * Search for a medicine by batch number and patient ID.
 * POST /api/medicines/search
 */
exports.searchMedicine = async (req, res, next) => {
  try {
    const { batchNumber, patientId } = req.body;

    if (!batchNumber || !patientId) {
      return res.status(400).json({ message: 'batchNumber and patientId are required' });
    }

    const med = await Medicine.findOne({ batchNumber, patient: patientId });

    if (med) {
      res.json({ found: true, medicine: med });
    } else {
      res.json({ found: false, message: 'Medicine not found in patient dashboard' });
    }
  } catch (err) {
    next(err);
  }
};

/**
 * Get recent scans for a shopkeeper
 * GET /api/medicines/shopkeeper/recent
 */
exports.getShopkeeperScans = async (req, res, next) => {
  try {
    // For demo purposes, we fetch the most recent 20 medicines globally
    // If strict auth is needed: Medicine.find({ addedBy: req.user._id })
    const scans = await Medicine.find().sort({ createdAt: -1 }).limit(20);
    res.json({ success: true, scans });
  } catch (err) {
    next(err);
  }
};

/**
 * Update an existing medicine (e.g., set dose schedule or details).
 * PUT /api/medicines/:id
 */
exports.updateMedicine = async (req, res, next) => {
  try {
    const med = await Medicine.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!med) {
      return res.status(404).json({ message: 'Medicine not found' });
    }
    res.json({ success: true, medicine: med });
  } catch (err) {
    next(err);
  }
};

/**
 * Get all medicines linked to the authenticated patient
 * GET /api/medicines/patient/me
 */
exports.getPatientMedicines = async (req, res, next) => {
  try {
    const meds = await Medicine.find({ patient: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, medicines: meds });
  } catch (err) {
    next(err);
  }
};
