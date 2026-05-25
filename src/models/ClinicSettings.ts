import { Schema, model, models, type Model } from "mongoose";

export interface ClinicSettingsDocument {
  key: "default";
  openingTime: string;
  closingTime: string;
  slotDuration: number;
  bookingsPaused: boolean;
  holidays: string[];
  workingDays: number[];
  maxAdvanceDays: number;
  timeZone: string;
  clinicAddress: string;
  mapsLink: string;
  whatsappNumber: string;
  reminderMinutesBefore: number;
  createdAt: Date;
  updatedAt: Date;
}

const clinicSettingsSchema = new Schema<ClinicSettingsDocument>(
  {
    key: { type: String, default: "default", unique: true },
    openingTime: { type: String, default: "10:00" },
    closingTime: { type: String, default: "19:00" },
    slotDuration: { type: Number, default: 20, min: 5, max: 120 },
    bookingsPaused: { type: Boolean, default: false },
    holidays: { type: [String], default: [] },
    workingDays: { type: [Number], default: [1, 2, 3, 4, 5, 6] },
    maxAdvanceDays: { type: Number, default: 45 },
    timeZone: { type: String, default: "Asia/Kolkata" },
    clinicAddress: {
      type: String,
      default: "Dr Jain's Skin Care Clinic, Main Road, New Delhi, India"
    },
    mapsLink: {
      type: String,
      default: "https://maps.google.com/?q=Dr%20Jain%27s%20Skin%20Care%20Clinic"
    },
    whatsappNumber: { type: String, default: "919999999999" },
    reminderMinutesBefore: { type: Number, default: 120 }
  },
  { timestamps: true }
);

export const ClinicSettings =
  (models.ClinicSettings as Model<ClinicSettingsDocument>) ||
  model<ClinicSettingsDocument>("ClinicSettings", clinicSettingsSchema);
