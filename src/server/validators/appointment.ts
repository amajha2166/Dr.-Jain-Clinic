import { z } from "zod";

const dateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date format.");
const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id.").optional();

export const bookingSchema = z.object({
  name: z.string().trim().min(2).max(100),
  age: z.coerce.number().int().min(0).max(120),
  gender: z.enum(["female", "male", "other", "prefer_not_to_say"]),
  phone: z.string().trim().min(8).max(20),
  email: z.string().trim().email().optional().or(z.literal("")),
  concern: z.string().trim().min(3).max(700),
  preferredDate: dateKey,
  doctorId: objectId,
  source: z.enum(["website", "mobile", "admin"]).optional()
});

export const availabilitySchema = z.object({
  date: dateKey,
  doctorId: objectId
});

export const trackSchema = z.object({
  phone: z.string().trim().min(8).max(20),
  appointmentId: z.string().trim().min(4).max(40).optional()
});

export const rescheduleSchema = z.object({
  phone: z.string().trim().min(8).max(20),
  preferredDate: dateKey
});

export const cancelSchema = z.object({
  phone: z.string().trim().min(8).max(20)
});

export const statusSchema = z.object({
  status: z.enum(["pending", "confirmed", "completed", "cancelled"])
});

export type BookingInput = z.infer<typeof bookingSchema>;
