import { z } from "zod";

const time = z.string().regex(/^\d{2}:\d{2}$/);
const dateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const settingsSchema = z
  .object({
    openingTime: time,
    closingTime: time,
    slotDuration: z.coerce.number().int().min(5).max(120),
    bookingsPaused: z.boolean(),
    holidays: z.array(dateKey).default([]),
    workingDays: z.array(z.coerce.number().int().min(0).max(6)).min(1).max(7),
    maxAdvanceDays: z.coerce.number().int().min(1).max(365),
    timeZone: z.string().min(3),
    clinicAddress: z.string().trim().min(5).max(500),
    mapsLink: z.string().url(),
    whatsappNumber: z.string().trim().min(8).max(20),
    reminderMinutesBefore: z.coerce.number().int().min(10).max(1440)
  })
  .refine((value) => value.closingTime > value.openingTime, {
    message: "Closing time must be after opening time.",
    path: ["closingTime"]
  });

export const doctorSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  specialty: z.string().trim().min(3).max(140),
  bio: z.string().trim().max(1000).optional(),
  avatarUrl: z.string().url().optional().or(z.literal("")),
  active: z.boolean().default(true)
});
