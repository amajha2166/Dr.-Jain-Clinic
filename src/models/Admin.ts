import { Schema, model, models, type Model } from "mongoose";

export interface AdminDocument {
  name: string;
  email: string;
  passwordHash: string;
  role: "super_admin" | "manager";
  active: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const adminSchema = new Schema<AdminDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["super_admin", "manager"], default: "manager" },
    active: { type: Boolean, default: true },
    lastLoginAt: Date
  },
  { timestamps: true }
);

export const Admin =
  (models.Admin as Model<AdminDocument>) || model<AdminDocument>("Admin", adminSchema);
