const express = require("express");
const dotenv = require("dotenv");
const sequelize = require("./config/database");
// const User = require("./models/User"); // Ensure model is loaded
const authRoutes = require("./routes/auth");

dotenv.config();
const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);

sequelize.sync()
  .then(() => console.log("✅ Database & tables synced"))
  .catch(err => console.error("❌ Error syncing DB:", err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
