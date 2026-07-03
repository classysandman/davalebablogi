const express = require("express");

const Blog = require("../models/Blog");
const User = require("../models/User");
const isAuth = require("../middlewares/isAuth");
const validate = require("../middlewares/validate");
const { createBlogSchema, updateBlogSchema } = require("../validators/blogValidator");

const router = express.Router();


router.use(isAuth);

router.get("/", async (req, res) => {
  try {
    const blogs = await Blog.find().populate("author", "fullName email");
    return res.status(200).json(blogs);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
});


router.get("/:id", async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate("author", "fullName email");
    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }
    return res.status(200).json(blog);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
});


router.post("/", validate(createBlogSchema), async (req, res) => {
  try {
    const { title, content } = req.body;

    const blog = await Blog.create({
      title,
      content,
      author: req.user.id,
    });

    
    await User.findByIdAndUpdate(req.user.id, { $push: { blogs: blog._id } });

    return res.status(201).json({ message: "Blog created successfully", blog });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
});


router.put("/:id", validate(updateBlogSchema), async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    
    if (blog.author.toString() !== req.user.id) {
      return res.status(403).json({ message: "You are not allowed to update this blog" });
    }

    Object.assign(blog, req.body);
    await blog.save();

    return res.status(200).json({ message: "Blog updated successfully", blog });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
});


router.delete("/:id", async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    
    if (blog.author.toString() !== req.user.id) {
      return res.status(403).json({ message: "You are not allowed to delete this blog" });
    }

    await blog.deleteOne();

    
    await User.findByIdAndUpdate(blog.author, { $pull: { blogs: blog._id } });

    return res.status(200).json({ message: "Blog deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", error: error.message });
  }
});

module.exports = router;
