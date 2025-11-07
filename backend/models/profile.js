const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Profile = sequelize.define('Profile', {
  name: DataTypes.STRING,
  url: { type: DataTypes.STRING, allowNull: false, unique: true },
  about: DataTypes.TEXT,
  bio: DataTypes.TEXT,
  location: DataTypes.STRING,
  followerCount: DataTypes.STRING,
  connectionCount: DataTypes.STRING,
  bioLine: DataTypes.STRING
});

module.exports = Profile;
