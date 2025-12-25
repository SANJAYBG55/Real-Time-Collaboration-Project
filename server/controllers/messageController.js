const { Message, User } = require('../models');

// Get messages for a room
const getMessages = async (req, res) => {
  try {
    const roomId = req.params.roomId;
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    const messages = await Message.findAll({
      where: { room_id: roomId },
      include: [
        { model: User, as: 'sender', attributes: ['id', 'username', 'avatar_url'] }
      ],
      order: [['created_at', 'ASC']],
      limit,
      offset
    });

    res.json({
      success: true,
      data: { messages }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching messages',
      error: error.message
    });
  }
};

// Create a message (used internally, mainly for socket)
const createMessage = async (senderId, roomId, content) => {
  try {
    const message = await Message.create({
      content,
      sender_id: senderId,
      room_id: roomId
    });

    const messageWithSender = await Message.findByPk(message.id, {
      include: [
        { model: User, as: 'sender', attributes: ['id', 'username', 'avatar_url'] }
      ]
    });

    return messageWithSender;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  getMessages,
  createMessage
};
