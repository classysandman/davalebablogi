const { z } = require("zod");

const createBlogSchema = z.object({
  title: z
    .string({ required_error: "title is required" })
    .trim()
    .min(3, "title must be at least 3 characters long"),
  content: z
    .string({ required_error: "content is required" })
    .trim()
    .min(10, "content must be at least 10 characters long"),
});

// On update, all fields are optional, but at least one must be provided
const updateBlogSchema = z
  .object({
    title: z.string().trim().min(3, "title must be at least 3 characters long").optional(),
    content: z.string().trim().min(10, "content must be at least 10 characters long").optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field (title or content) must be provided",
  });

module.exports = { createBlogSchema, updateBlogSchema };
