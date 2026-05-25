import { Schema, model, models, type Model, type Types } from "mongoose";

export interface SlotLockDocument {
  _id: string;
  doctorId: Types.ObjectId;
  date: string;
  start: string;
  end: string;
  status: "reserved" | "confirmed" | "released" | "expired";
  appointmentId?: string;
  holdExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const slotLockSchema = new Schema<SlotLockDocument>(
  {
    _id: { type: String },
    doctorId: { type: Schema.Types.ObjectId, ref: "Doctor", required: true },
    date: { type: String, required: true, index: true },
    start: { type: String, required: true },
    end: { type: String, required: true },
    status: {
      type: String,
      enum: ["reserved", "confirmed", "released", "expired"],
      default: "reserved",
      index: true
    },
    appointmentId: String,
    holdExpiresAt: Date
  },
  { timestamps: true }
);

slotLockSchema.index({ doctorId: 1, date: 1, start: 1 }, { unique: true });

export const SlotLock =
  (models.SlotLock as Model<SlotLockDocument>) || model<SlotLockDocument>("SlotLock", slotLockSchema);
