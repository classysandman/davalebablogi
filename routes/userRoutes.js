const express = require("express");

const User = require("../models/User");
const Blog = require("../models/Blog");
const isAuth = require("../middlewares/isAuth");
const validate = require("../middlewares/validate");
const { updateUserSchema } = require("../validators/userValidator");

const router = express.Router();


router.get("/", async (req, res) => {
  try {
    const users = await User.find().populate("blogs", "title content");
    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
});


router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate("blogs", "title content");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
});


router.put("/:id", isAuth, validate(updateUserSchema), async (req, res) => {
  try {
    if (req.params.id !== req.user.id) {
      return res.status(403).json({ message: "You are not allowed to update this user" });
    }

    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ message: "User updated successfully", user });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
});


router.delete("/:id", isAuth, async (req, res) => {
  try {
    if (req.params.id !== req.user.id) {
      return res.status(403).json({ message: "You are not allowed to delete this user" });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    
    await Blog.deleteMany({ author: user._id });
    await user.deleteOne();

    return res.status(200).json({ message: "User and their blogs deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
});

module.exports = router;
