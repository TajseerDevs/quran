const { DataTypes } = require('sequelize');
const sequelize = require('../config/database'); // Your Sequelize instance

const UserPreferences = sequelize.define('UserPreferences', {
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
  },
  fcmToken: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  notificationsEnabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  timestamps: true, // Optional: will automatically add createdAt/updatedAt columns
  tableName: 'user_preferences', // Custom table name
});

module.exports = UserPreferences;


/* 
// /models/UserPreferences.js

const { DataTypes } = require('sequelize');
const sequelize = require('../database');  // Your sequelize instance

const UserPreferences = sequelize.define('UserPreferences', {
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
  },
  fcmToken: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  notificationsEnabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
});

module.exports = UserPreferences;

*/