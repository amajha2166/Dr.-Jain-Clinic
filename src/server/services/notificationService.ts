import type { AppointmentDocument } from "@/models/Appointment";
import type { ClinicSettingsDocument } from "@/models/ClinicSettings";
import { Notification } from "@/models/Notification";
import { formatDisplayDate, formatDisplaySlot } from "@/lib/dates";

type NotificationTemplate = "booking_confirmation" | "appointment_reminder" | "cancellation" | "reschedule";

function provider() {
  const value = process.env.WHATSAPP_PROVIDER || "mock";
  if (value === "meta" || value === "twilio") {
    return value;
  }
  return "mock";
}

export function buildAppointmentMessage(
  appointment: AppointmentDocument,
  settings: ClinicSettingsDocument,
  template: NotificationTemplate
) {
  const intro =
    template === "appointment_reminder"
      ? "This is a reminder for your appointment at Dr Jain's Skin Care Clinic."
      : template === "cancellation"
        ? "Your appointment at Dr Jain's Skin Care Clinic has been cancelled."
        : template === "reschedule"
          ? "Your appointment at Dr Jain's Skin Care Clinic has been rescheduled."
          : "Your appointment at Dr Jain's Skin Care Clinic has been confirmed.";

  return `Hello ${appointment.patient.name},
${intro}

Appointment Number: #${appointment.appointmentId}
Date: ${formatDisplayDate(appointment.scheduledDate)}
Time: ${formatDisplaySlot(appointment.slotStart, appointment.slotEnd)}

Please arrive 10 minutes early.

Clinic Address:
${settings.clinicAddress}

Google Maps:
${settings.mapsLink}

Thank you.`;
}

async function sendViaMeta(to: string, message: string) {
  const token = process.env.META_WHATSAPP_TOKEN;
  const phoneNumberId = process.env.META_WHATSAPP_PHONE_NUMBER_ID;
  const version = process.env.META_WHATSAPP_API_VERSION || "v20.0";

  if (!token || !phoneNumberId) {
    throw new Error("Meta WhatsApp credentials are not configured.");
  }

  const response = await fetch(`https://graph.facebook.com/${version}/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "text",
      text: {
        preview_url: true,
        body: message
      }
    })
  });

  const body = await response.json();
  if (!response.ok) {
    throw new Error(body?.error?.message || "Meta WhatsApp send failed.");
  }

  return body?.messages?.[0]?.id as string | undefined;
}

async function sendViaTwilio(to: string, message: string) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM;

  if (!sid || !token || !from) {
    throw new Error("Twilio WhatsApp credentials are not configured.");
  }

  const params = new URLSearchParams({
    From: from,
    To: `whatsapp:+${to}`,
    Body: message
  });

  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: params
  });

  const body = await response.json();
  if (!response.ok) {
    throw new Error(body?.message || "Twilio WhatsApp send failed.");
  }

  return body?.sid as string | undefined;
}

export async function sendAppointmentWhatsApp(
  appointment: AppointmentDocument,
  settings: ClinicSettingsDocument,
  template: NotificationTemplate
) {
  const selectedProvider = provider();
  const message = buildAppointmentMessage(appointment, settings, template);

  const log = await Notification.create({
    appointmentId: appointment.appointmentId,
    recipient: appointment.patient.normalizedPhone,
    channel: "whatsapp",
    template,
    provider: selectedProvider,
    status: "queued",
    message
  });

  try {
    const providerMessageId =
      selectedProvider === "meta"
        ? await sendViaMeta(appointment.patient.normalizedPhone, message)
        : selectedProvider === "twilio"
          ? await sendViaTwilio(appointment.patient.normalizedPhone, message)
          : `mock_${Date.now()}`;

    await Notification.updateOne(
      { _id: log._id },
      {
        $set: {
          status: "sent",
          providerMessageId,
          sentAt: new Date()
        }
      }
    );
  } catch (error) {
    await Notification.updateOne(
      { _id: log._id },
      {
        $set: {
          status: "failed",
          error: error instanceof Error ? error.message : "Unknown notification error"
        }
      }
    );
  }
}
