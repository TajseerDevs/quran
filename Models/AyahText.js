const { DataTypes,Sequelize } = require("sequelize");
const sequelize = require("../config/database"); // Import your Sequelize instance

const AyahText = sequelize.define("quran_text", {
    index: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    sura: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    aya: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    text: {
        type: DataTypes.TEXT,
        allowNull: false,
    }

}, {
    tableName: "quran_text",
    timestamps: false
});


module.exports = AyahText;
