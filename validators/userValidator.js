const { z } = require("zod");

const signUpSchema = z.object({
  fullName: z
    .string({ required_error: "fullName is required" })
    .trim()
    .min(2, "fullName must be at least 2 characters long"),
  email: z
    .string({ required_error: "email is required" })
    .trim()
    .email("Invalid email address"),
  password: z
    .string({ required_error: "password is required" })
    .min(6, "password must be at least 6 characters long"),
  birthDate: z
    .string({ required_error: "birthDate is required" })
    .refine((val) => !isNaN(Date.parse(val)), {
      message: "birthDate must be a valid date (e.g. 2000-01-31)",
    }),
});

const signInSchema = z.object({
  email: z
    .string({ required_error: "email is required" })
    .trim()
    .email("Invalid email address"),
  password: z.string({ required_error: "password is required" }).min(1, "password is required"),
});

const updateUserSchema = z
  .object({
    fullName: z.string().trim().min(2, "fullName must be at least 2 characters long").optional(),
    birthDate: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), {
        message: "birthDate must be a valid date (e.g. 2000-01-31)",
      })
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field (fullName or birthDate) must be provided",
  });

module.exports = { signUpSchema, signInSchema, updateUserSchema };
