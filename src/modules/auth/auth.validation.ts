import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().toLowerCase().pipe(z.email("Invalid email address")),
  password: z.string().min(6, "Password must be at least 6 characters long"),
  role: z.enum(["attendee", "organizer"]).default("attendee"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Invalid email address")),
  password: z.string().min(6, "Password must be at least 6 characters long"),
});

export type TSignup = z.infer<typeof signupSchema>;
export type TLogin = z.infer<typeof loginSchema>;
