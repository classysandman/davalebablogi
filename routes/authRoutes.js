const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const validate = require("../middlewares/validate");
const { signUpSchema, signInSchema } = require("../validators/userValidator");

const router = express.Router();

function generateToken(user) {
  return jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
}


router.post("/sign-up", validate(signUpSchema), async (req, res) => {
  try {
    const { fullName, email, password, birthDate } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      birthDate,
    });

    const token = generateToken(user);

    return res.status(201).json({ message: "User registered successfully", token, user });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
});



router.post("/sign-in", validate(signInSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user);

    return res.status(200).json({ message: "Signed in successfully", token, user });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
});

module.exports = router;
