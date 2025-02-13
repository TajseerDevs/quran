const { DataTypes,Sequelize } = require("sequelize");
const sequelize = require("../config/database"); // Import your Sequelize instance

const AyahCache = sequelize.define("AyahCache", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    ayah_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    verse_number: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    verse_key: {
        type: DataTypes.STRING,
        allowNull: false
    },
    hizb_number: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    rub_el_hizb_number: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    ruku_number: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    manzil_number: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    sajdah_number: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    page_number: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    juz_number: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
    }
}, {
    tableName: "ayah_cache",
    timestamps: false
});


module.exports = AyahCache;
