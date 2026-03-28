const express = require('express');
const cors = require('cors');

// ── Route imports ──────────────────────────────────────────────────────────────
const scanRoutes         = require('./routes/scan.routes');
const medicineRoutes     = require('./routes/medicine.routes');
const patientRoutes      = require('./routes/patient.routes');
const guardianRoutes     = require('./routes/guardian.routes');
const prescriptionRoutes = require('./routes/prescription.routes');
const alertRoutes        = require('./routes/alert.routes');
const authRoutes         = require('./routes/auth.routes');

const app = express();

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (_req, res) => res.json({ status: 'OK', time: new Date() }));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/scan',          scanRoutes);
app.use('/api/medicines',     medicineRoutes);
app.use('/api/patients',      patientRoutes);
app.use('/api/guardians',     guardianRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/alerts',        alertRoutes);


// ── 404 & error handler ───────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(require('./middleware/auth.middleware').errorHandler);

module.exports = app;
