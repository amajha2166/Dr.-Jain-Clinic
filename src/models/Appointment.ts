import { Schema, model, models, type Model, type Types } from "mongoose";
import type { AppointmentStatus } from "@/types/api";

export interface AppointmentDocument {
  _id: Types.ObjectId;
  appointmentId: string;
  tokenNumber: number;
  queuePosition: number;
  userId?: Types.ObjectId;
  doctorId: Types.ObjectId;
  doctorName: string;
  patient: {
    name: string;
    age: number;
    gender: "female" | "male" | "other" | "prefer_not_to_say";
    phone: string;
    normalizedPhone: string;
    email?: string;
    concern: string;
  };
  preferredDate: string;
  scheduledDate: string;
  slotStart: string;
  slotEnd: string;
  status: AppointmentStatus;
  source: "website" | "mobile" | "admin";
  isSlotActive: boolean;
  reminderSentAt?: Date;
  cancelledAt?: Date;
  completedAt?: Date;
  rescheduleHistory: Array<{
    fromDate: string;
    fromStart: string;
    fromEnd: string;
    toDate: string;
    toStart: string;
    toEnd: string;
    at: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<AppointmentDocument>(
  {
    appointmentId: { type: String, required: true, unique: true, index: true },
    tokenNumber: { type: Number, required: true },
    queuePosition: { type: Number, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    doctorId: { type: Schema.Types.ObjectId, ref: "Doctor", required: true, index: true },
    doctorName: { type: String, required: true },
    patient: {
      name: { type: String, required: true, trim: true },
      age: { type: Number, required: true, min: 0, max: 120 },
      gender: {
        type: String,
        enum: ["female", "male", "other", "prefer_not_to_say"],
        required: true
      },
      phone: { type: String, required: true, trim: true },
      normalizedPhone: { type: String, required: true, trim: true, index: true },
      email: { type: String, lowercase: true, trim: true },
      concern: { type: String, required: true, trim: true }
    },
    preferredDate: { type: String, required: true, index: true },
    scheduledDate: { type: String, required: true, index: true },
    slotStart: { type: String, required: true },
    slotEnd: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "confirmed",
      index: true
    },
    source: { type: String, enum: ["website", "mobile", "admin"], default: "website" },
    isSlotActive: { type: Boolean, default: true, index: true },
    reminderSentAt: Date,
    cancelledAt: Date,
    completedAt: Date,
    rescheduleHistory: {
      type: [
        {
          fromDate: String,
          fromStart: String,
          fromEnd: String,
          toDate: String,
          toStart: String,
          toEnd: String,
          at: { type: Date, default: Date.now }
        }
      ],
      default: []
    }
  },
  { timestamps: true }
);

appointmentSchema.index(
  { doctorId: 1, scheduledDate: 1, slotStart: 1, isSlotActive: 1 },
  { unique: true, partialFilterExpression: { isSlotActive: true } }
);
appointmentSchema.index({ "patient.normalizedPhone": 1, scheduledDate: -1 });
appointmentSchema.index({ doctorId: 1, scheduledDate: 1, tokenNumber: 1 });

export const Appointment =
  (models.Appointment as Model<AppointmentDocument>) ||
  model<AppointmentDocument>("Appointment", appointmentSchema);
