const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const RoomMember = sequelize.define('RoomMember', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  room_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'rooms',
      key: 'id'
    }
  }
}, {
  tableName: 'room_members',
  timestamps: true,
  createdAt: 'joined_at',
  updatedAt: false,
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'room_id']
    }
  ]
});

module.exports = RoomMember;
