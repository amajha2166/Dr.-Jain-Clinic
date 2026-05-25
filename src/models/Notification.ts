import { Schema, model, models, type Model } from "mongoose";

export interface NotificationDocument {
  appointmentId?: string;
  recipient: string;
  channel: "whatsapp" | "sms" | "email";
  template: "booking_confirmation" | "appointment_reminder" | "cancellation" | "reschedule";
  provider: "meta" | "twilio" | "mock";
  status: "queued" | "sent" | "failed";
  message: string;
  providerMessageId?: string;
  error?: string;
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<NotificationDocument>(
  {
    appointmentId: { type: String, index: true },
    recipient: { type: String, required: true, index: true },
    channel: { type: String, enum: ["whatsapp", "sms", "email"], required: true },
    template: {
      type: String,
      enum: ["booking_confirmation", "appointment_reminder", "cancellation", "reschedule"],
      required: true
    },
    provider: { type: String, enum: ["meta", "twilio", "mock"], required: true },
    status: { type: String, enum: ["queued", "sent", "failed"], default: "queued", index: true },
    message: { type: String, required: true },
    providerMessageId: String,
    error: String,
    sentAt: Date
  },
  { timestamps: true }
);

export const Notification =
  (models.Notification as Model<NotificationDocument>) ||
  model<NotificationDocument>("Notification", notificationSchema);
