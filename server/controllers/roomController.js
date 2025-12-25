const { Room, User, RoomMember } = require('../models');

// Create a new room
const createRoom = async (req, res) => {
  try {
    const { name, description } = req.body;

    const room = await Room.create({
      name,
      description,
      created_by: req.user.id
    });

    // Add creator as a member
    await RoomMember.create({
      user_id: req.user.id,
      room_id: room.id
    });

    const roomWithCreator = await Room.findByPk(room.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'username', 'avatar_url'] }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: { room: roomWithCreator }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating room',
      error: error.message
    });
  }
};

// Get all rooms
const getRooms = async (req, res) => {
  try {
    const rooms = await Room.findAll({
      include: [
        { model: User, as: 'creator', attributes: ['id', 'username', 'avatar_url'] }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: { rooms }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching rooms',
      error: error.message
    });
  }
};

// Get single room
const getRoom = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'username', 'avatar_url'] },
        { model: User, as: 'members', attributes: ['id', 'username', 'avatar_url', 'is_online'] }
      ]
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    res.json({
      success: true,
      data: { room }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching room',
      error: error.message
    });
  }
};

// Join a room
const joinRoom = async (req, res) => {
  try {
    const roomId = req.params.id;
    const userId = req.user.id;

    const room = await Room.findByPk(roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Check if already a member
    const existingMember = await RoomMember.findOne({
      where: { user_id: userId, room_id: roomId }
    });

    if (existingMember) {
      return res.json({
        success: true,
        message: 'Already a member of this room'
      });
    }

    await RoomMember.create({
      user_id: userId,
      room_id: roomId
    });

    res.json({
      success: true,
      message: 'Joined room successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error joining room',
      error: error.message
    });
  }
};

// Leave a room
const leaveRoom = async (req, res) => {
  try {
    const roomId = req.params.id;
    const userId = req.user.id;

    await RoomMember.destroy({
      where: { user_id: userId, room_id: roomId }
    });

    res.json({
      success: true,
      message: 'Left room successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error leaving room',
      error: error.message
    });
  }
};

// Get room members
const getRoomMembers = async (req, res) => {
  try {
    const roomId = req.params.id;

    const members = await RoomMember.findAll({
      where: { room_id: roomId },
      include: [
        { model: User, attributes: ['id', 'username', 'avatar_url', 'is_online'] }
      ]
    });

    res.json({
      success: true,
      data: { members: members.map(m => m.User) }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching room members',
      error: error.message
    });
  }
};

// Get user's joined rooms
const getMyRooms = async (req, res) => {
  try {
    const userId = req.user.id;

    const roomMembers = await RoomMember.findAll({
      where: { user_id: userId },
      include: [
        {
          model: Room,
          include: [
            { model: User, as: 'creator', attributes: ['id', 'username', 'avatar_url'] }
          ]
        }
      ]
    });

    const rooms = roomMembers.map(rm => rm.Room);

    res.json({
      success: true,
      data: { rooms }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching your rooms',
      error: error.message
    });
  }
};

module.exports = {
  createRoom,
  getRooms,
  getRoom,
  joinRoom,
  leaveRoom,
  getRoomMembers,
  getMyRooms
};
