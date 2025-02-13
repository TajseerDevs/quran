// models/ReadingHistory.js
const { DataTypes, Sequelize } = require("sequelize");
const sequelize = require("../config/database"); // Import your Sequelize instance

const ReadingHistory = sequelize.define('ReadingHistory', {
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,  // Assuming you want one record per user
    },
    last_surah: {
        type: DataTypes.STRING(100),  // or you could use ENUM if you want specific surahs
        allowNull: false,
    },
    last_ayah: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    last_page: {
        type: DataTypes.INTEGER,
        allowNull: true, // If not required, can be nullable
    },
    timestamp: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
    },
}
, {
    tableName: "reading_history",
    timestamps: false
});

module.exports = ReadingHistory;

