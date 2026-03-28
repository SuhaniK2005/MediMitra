require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');
const connectDB = require('./src/config/db');

// ── Services that need io ──────────────────────────────────────────────────────
const { init: initSocket } = require('./src/services/socket.service');
const { startExpiryCron } = require('./src/services/expiry.service');

const server = http.createServer(app);

// ── Socket.io ─────────────────────────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: '*',          // React Native / Expo client
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Initialize socket service (avoids circular dependency)
initSocket(io);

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

// ── Boot ──────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5001;

connectDB().then(() => {
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Running on port ${PORT} (All Interfaces)`);
    startExpiryCron(io); // start background cron after DB connects
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n❌ Port ${PORT} is already in use!`);
      console.error('➡️  Run: taskkill /F /IM node.exe /T   (then restart)\n');
      process.exit(1); // Clean exit so nodemon doesn't loop
    } else {
      throw err;
    }
  });
});
