require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');
const connectDB = require('./src/config/db');

// ── Services that need io ──────────────────────────────────────────────────────
const { startExpiryCron } = require('./src/services/expiry.service');

const server = http.createServer(app);

// ── Socket.io ─────────────────────────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: '*',          // React Native / Expo client
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

io.on('connection', (socket) => {
  console.log(`[Socket] Client connected: ${socket.id}`);

  socket.on('join_patient_room', (patientId) => {
    socket.join(`patient_${patientId}`);
    console.log(`[Socket] ${socket.id} joined room: patient_${patientId}`);
  });

  socket.on('disconnect', () => {
    console.log(`[Socket] Client disconnected: ${socket.id}`);
  });
});

// Export io so controllers / services can emit events
module.exports = { io };

// ── Boot ──────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`[Server] Running on port ${PORT}`);
    startExpiryCron(io); // start background cron after DB connects
  });
});
