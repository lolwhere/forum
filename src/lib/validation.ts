import { z } from "zod";

export const registerSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(24, "Username must be at most 24 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Letters, numbers, underscores only"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

export const threadSchema = z.object({
  title: z.string().min(3, "Title too short").max(120),
  categoryId: z.string().min(1, "Pick a category"),
  body: z.string().min(1, "Write something").max(20000),
});