const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User, RefreshToken } = require("../models");

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    console.log("jsjsjdnjnsndcjs", name, email, password);
    let alreadyExits = await User.findOne({
      where: {
        email,
      },
    });
    if (alreadyExits) {
      return res.status(400).json({ msg: "Email already registered" });
    }
    let hashedPassword = await bcrypt.hash(password, 10);
    let user = await User.create({ name, email, password: hashedPassword });
    return res.status(201).json({ msg: "User successfully created", user });
  } catch (error) {
    console.log(error);
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "15m",
    });

    const refreshToken = jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );
    await RefreshToken.create({
      token: refreshToken,
      user_id: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    res.json({ message: "Login successful", token, refreshToken });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.refreshToken = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ msg: "Token is required" });
    }
    const savedToken = RefreshToken.findOne({ where: { token: token } });
    if (!savedToken) {
      return res.status(400).json({ msg: "Token not found" });
    }
    jwt.verify(token, process.env.JWT_REFRESH_SECRET, async (err, user) => {
      if (err)
        return res.status(403).json({ message: "Invalid refresh token" });
      const newAccessToken = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
        expiresIn: "1h",
      });
      res.json({ accessToken: newAccessToken });
    });
  } catch (error) {
    console.log(error);
  }
};

exports.logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken)
      return res.status(400).json({ message: "Refresh token required" });
    await RefreshToken.destroy({ where: { token: refreshToken } });
    res.json({ message: "Logged out successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
