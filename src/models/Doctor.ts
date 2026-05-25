import { Schema, model, models, type Model, type Types } from "mongoose";

export interface DoctorDocument {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  specialty: string;
  bio: string;
  avatarUrl?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const doctorSchema = new Schema<DoctorDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, unique: true },
    specialty: { type: String, required: true, trim: true },
    bio: { type: String, default: "" },
    avatarUrl: String,
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const Doctor =
  (models.Doctor as Model<DoctorDocument>) || model<DoctorDocument>("Doctor", doctorSchema);
