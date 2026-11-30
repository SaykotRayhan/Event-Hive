import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  category: z.string().trim().min(1, "Category is required"),
  date: z.iso.datetime("Date must be a valid ISO date string"),
  location: z.string().trim().min(1, "Location is required"),
  total_seats: z.number().int().positive("Total seats must be at least 1"),
  price: z.number().nonnegative("Price cannot be negative"),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Empty body",
    path: ["body"],
  });

export const eventIdSchema = z.object({
  id: z.coerce
    .number({ error: "Invalid id" })
    .int("Invalid id")
    .positive("Invalid id"),
});

export type TCreateEvent = z.infer<typeof createEventSchema>;
export type TUpdateEvent = z.infer<typeof updateEventSchema>;
