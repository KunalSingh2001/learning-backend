const bcrypt  = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require("../models/User");

exports.register = async(req, res) => {
    try{
        const {name, email, password} = req.body;
        let alreadyExits = await User.findOne({
            where: {
                email
            }
        });
        if (alreadyExits) {
            return res.status(400).json({msg: "Email already registered"});
        }
        let hashedPassword = await bcrypt.hash(password)
        let user = await User.create({name, email, password:hashedPassword });
        return res.status(201).json({msg:"User successfully created", user})
    } catch(error) {
        console.log(error)
    }
}


exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Generate JWT token
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.json({ message: "Login successful", token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};