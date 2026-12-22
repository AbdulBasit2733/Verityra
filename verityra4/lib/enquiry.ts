import { z } from "zod"
export const classes = [
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11",
  "Class 12",
  "Completed Class 12",
] as const
export const targets = [
  "School",
  "Boards",
  "NEET",
  "JEE Main",
  "JEE Advanced",
  "Other",
] as const
export const enquiry = z.object({
  name: z.string().trim().min(1).max(100),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/),
  standard: z.enum(classes),
  exam: z.enum(targets),
  email: z.string().trim().max(254).email().or(z.literal("")).optional(),
  message: z.string().trim().max(1000).optional(),
  website: z.literal("").optional(),
})
