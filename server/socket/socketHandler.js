const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { createMessage } = require('../controllers/messageController');

// Store connected users: { socketId: { user, rooms: [] } }
const connectedUsers = new Map();

const initializeSocket = (io) => {
  // Middleware to authenticate socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(decoded.id);

      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    console.log(`User connected: ${socket.user.username}`);

    // Update user online status
    await User.update({ is_online: true }, { where: { id: socket.user.id } });

    // Store connected user
    connectedUsers.set(socket.id, {
      user: socket.user,
      rooms: []
    });

    // Join a chat room
    socket.on('join-room', async (roomId) => {
      const roomIdStr = `room-${roomId}`;
      socket.join(roomIdStr);

      // Track which rooms this socket is in
      const userData = connectedUsers.get(socket.id);
      if (userData && !userData.rooms.includes(roomId)) {
        userData.rooms.push(roomId);
      }

      // Get all users in this room
      const usersInRoom = [];
      for (const [, data] of connectedUsers) {
        if (data.rooms.includes(roomId)) {
          usersInRoom.push({
            id: data.user.id,
            username: data.user.username,
            avatar_url: data.user.avatar_url
          });
        }
      }

      // Notify others in the room
      socket.to(roomIdStr).emit('user-joined', {
        user: {
          id: socket.user.id,
          username: socket.user.username,
          avatar_url: socket.user.avatar_url
        }
      });

      // Send current users list to the joining user
      socket.emit('room-users', usersInRoom);

      console.log(`${socket.user.username} joined room ${roomId}`);
    });

    // Leave a chat room
    socket.on('leave-room', (roomId) => {
      const roomIdStr = `room-${roomId}`;
      socket.leave(roomIdStr);

      // Remove room from user's room list
      const userData = connectedUsers.get(socket.id);
      if (userData) {
        userData.rooms = userData.rooms.filter(r => r !== roomId);
      }

      // Notify others
      socket.to(roomIdStr).emit('user-left', {
        user: {
          id: socket.user.id,
          username: socket.user.username
        }
      });

      console.log(`${socket.user.username} left room ${roomId}`);
    });

    // Handle new message
    socket.on('send-message', async ({ roomId, content }) => {
      try {
        const message = await createMessage(socket.user.id, roomId, content);

        const roomIdStr = `room-${roomId}`;

        // Send to all users in the room (including sender)
        io.to(roomIdStr).emit('new-message', message);

        console.log(`Message sent in room ${roomId} by ${socket.user.username}`);
      } catch (error) {
        socket.emit('error', { message: 'Failed to send message' });
        console.error('Error sending message:', error);
      }
    });

    // Handle typing indicator
    socket.on('typing-start', (roomId) => {
      const roomIdStr = `room-${roomId}`;
      socket.to(roomIdStr).emit('user-typing', {
        user: {
          id: socket.user.id,
          username: socket.user.username
        }
      });
    });

    socket.on('typing-stop', (roomId) => {
      const roomIdStr = `room-${roomId}`;
      socket.to(roomIdStr).emit('user-stop-typing', {
        user: {
          id: socket.user.id,
          username: socket.user.username
        }
      });
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.user.username}`);

      // Update user online status
      await User.update({ is_online: false }, { where: { id: socket.user.id } });

      // Notify all rooms this user was in
      const userData = connectedUsers.get(socket.id);
      if (userData) {
        userData.rooms.forEach(roomId => {
          const roomIdStr = `room-${roomId}`;
          socket.to(roomIdStr).emit('user-left', {
            user: {
              id: socket.user.id,
              username: socket.user.username
            }
          });
        });
      }

      // Remove from connected users
      connectedUsers.delete(socket.id);
    });
  });
};

module.exports = { initializeSocket };
