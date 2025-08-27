const User = require("../models/User");
const RefreshToken = require("../models/RefreshToken");

User.hasMany(RefreshToken, { foreignKey: "userId", onDelete: "CASCADE" });
RefreshToken.belongsTo(User, { foreignKey: "userId", onDelete: "CASCADE" });

module.exports = { User, RefreshToken };