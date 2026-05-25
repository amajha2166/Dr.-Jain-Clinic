import { Schema, model, models, type Model } from "mongoose";

export interface UserDocument {
  name: string;
  phone: string;
  normalizedPhone: string;
  age?: number;
  gender?: "female" | "male" | "other" | "prefer_not_to_say";
  email?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    normalizedPhone: { type: String, required: true, trim: true, index: true },
    age: Number,
    gender: {
      type: String,
      enum: ["female", "male", "other", "prefer_not_to_say"]
    },
    email: { type: String, lowercase: true, trim: true },
    notes: String
  },
  { timestamps: true }
);

userSchema.index({ normalizedPhone: 1 }, { unique: true });

export const User =
  (models.User as Model<UserDocument>) || model<UserDocument>("User", userSchema);
