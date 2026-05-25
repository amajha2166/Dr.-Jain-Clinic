import { Schema, model, models, type Model, type Types } from "mongoose";

export interface AppointmentCounterDocument {
  doctorId: Types.ObjectId;
  date: string;
  sequence: number;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentCounterSchema = new Schema<AppointmentCounterDocument>(
  {
    doctorId: { type: Schema.Types.ObjectId, ref: "Doctor", required: true },
    date: { type: String, required: true },
    sequence: { type: Number, default: 0 }
  },
  { timestamps: true }
);

appointmentCounterSchema.index({ doctorId: 1, date: 1 }, { unique: true });

export const AppointmentCounter =
  (models.AppointmentCounter as Model<AppointmentCounterDocument>) ||
  model<AppointmentCounterDocument>("AppointmentCounter", appointmentCounterSchema);
