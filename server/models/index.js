const { sequelize } = require('../config/database');
const User = require('./User');
const Room = require('./Room');
const Message = require('./Message');
const RoomMember = require('./RoomMember');

// User - Room relationship (creator)
User.hasMany(Room, { foreignKey: 'created_by', as: 'createdRooms' });
Room.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// User - Message relationship
User.hasMany(Message, { foreignKey: 'sender_id', as: 'messages' });
Message.belongsTo(User, { foreignKey: 'sender_id', as: 'sender' });

// Room - Message relationship
Room.hasMany(Message, { foreignKey: 'room_id', as: 'messages' });
Message.belongsTo(Room, { foreignKey: 'room_id', as: 'room' });

// User - Room many-to-many through RoomMember
User.belongsToMany(Room, { through: RoomMember, foreignKey: 'user_id', as: 'joinedRooms' });
Room.belongsToMany(User, { through: RoomMember, foreignKey: 'room_id', as: 'members' });

// RoomMember associations
User.hasMany(RoomMember, { foreignKey: 'user_id' });
RoomMember.belongsTo(User, { foreignKey: 'user_id' });

Room.hasMany(RoomMember, { foreignKey: 'room_id' });
RoomMember.belongsTo(Room, { foreignKey: 'room_id' });

const syncDatabase = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('Database tables synchronized');
  } catch (error) {
    console.error('Error synchronizing database:', error.message);
  }
};

module.exports = {
  User,
  Room,
  Message,
  RoomMember,
  syncDatabase
};
