const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const RefreshToken = sequelize.define("RefreshToken", {
    token: {
        type:DataTypes.TEXT,
        allowNull:false
    },
    expiresAt: {
        type:DataTypes.DATE,
        allowNull: false
    },
}, {
    tableName: "refresh_tokens",
    timestamps: false,
    freezeTableName: true,
})

module.exports = RefreshToken;