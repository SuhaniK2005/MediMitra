require('dotenv').config({ path: './src/.env' });
const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');
const connectDB = require('./src/config/db');

// ── Services that need io ──────────────────────────────────────────────────────
const { startExpiryCron } = require('./src/services/expiry.service');

const { init } = require('./src/config/socket');

const server = http.createServer(app);

// ── Socket.io ─────────────────────────────────────────────────────────────────
const io = init(server);

// ── Boot ──────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`[Server] Running on port ${PORT}`);
    startExpiryCron(io); // start background cron after DB connects
  });
});
