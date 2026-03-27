const { Server } = require('socket.io');

let io;

/**
 * Initialize Socket.io with an HTTP server.
 * @param {http.Server} server - The HTTP server instance.
 * @returns {Server} The Socket.io instance.
 */
const init = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*', // React Native / Expo client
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

  return io;
};

/**
 * Get the initialized Socket.io instance.
 * @throws {Error} If socket.io is not initialized.
 * @returns {Server} The Socket.io instance.
 */
const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};

module.exports = { init, getIO };
