import { Types } from "mongoose";
import {
  formatDisplayDate,
  formatDisplaySlot,
  normalizePhone,
  slotKey,
  todayInTimeZone
} from "@/lib/dates";
import { Appointment, type AppointmentDocument } from "@/models/Appointment";
import { AppointmentCounter } from "@/models/AppointmentCounter";
import { Doctor } from "@/models/Doctor";
import { Notification } from "@/models/Notification";
import { SlotLock } from "@/models/SlotLock";
import { User } from "@/models/User";
import type { AppointmentStatus } from "@/types/api";
import { bookingSchema, type BookingInput } from "@/server/validators/appointment";
import { ensureClinicState } from "./clinicService";
import { confirmSlot, getSlotsForDate, releaseSlot, reserveSlot } from "./slotService";
import { sendAppointmentWhatsApp } from "./notificationService";

const activeStatuses: AppointmentStatus[] = ["pending", "confirmed"];

function publicAppointment(appointment: AppointmentDocument) {
  return {
    id: appointment._id.toString(),
    appointmentId: appointment.appointmentId,
    tokenNumber: appointment.tokenNumber,
    queuePosition: appointment.queuePosition,
    patientName: appointment.patient.name,
    patientPhone: appointment.patient.phone,
    concern: appointment.patient.concern,
    date: appointment.scheduledDate,
    displayDate: formatDisplayDate(appointment.scheduledDate),
    slotStart: appointment.slotStart,
    slotEnd: appointment.slotEnd,
    displaySlot: formatDisplaySlot(appointment.slotStart, appointment.slotEnd),
    doctorName: appointment.doctorName,
    status: appointment.status,
    createdAt: appointment.createdAt
  };
}

function isDuplicateKey(error: unknown) {
  return Boolean(
    typeof error === "object" &&
      error &&
      "code" in error &&
      (error as { code?: number }).code === 11000
  );
}

async function getDoctor(doctorId?: string) {
  const { doctor } = await ensureClinicState();

  if (!doctorId) {
    return doctor;
  }

  const selected = await Doctor.findOne({ _id: doctorId, active: true });
  if (!selected) {
    throw new Error("Selected doctor is not available.");
  }

  return selected;
}

async function nextCounter(doctorId: Types.ObjectId, date: string) {
  const counter = await AppointmentCounter.findOneAndUpdate(
    { doctorId, date },
    { $inc: { sequence: 1 } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return counter.sequence;
}

async function queuePositionForSlot(doctorId: Types.ObjectId, date: string, slotStart: string) {
  const ahead = await Appointment.countDocuments({
    doctorId,
    scheduledDate: date,
    status: { $in: activeStatuses },
    isSlotActive: true,
    slotStart: { $lt: slotStart }
  });

  return ahead + 1;
}

export async function getAvailability(input: { date: string; doctorId?: string }) {
  const { settings } = await ensureClinicState();
  const doctor = await getDoctor(input.doctorId);
  const slots = await getSlotsForDate(settings, doctor._id, input.date);

  return {
    date: input.date,
    doctor: {
      id: doctor._id.toString(),
      name: doctor.name,
      specialty: doctor.specialty
    },
    paused: settings.bookingsPaused,
    slots
  };
}

export async function createAppointment(raw: unknown) {
  const input = bookingSchema.parse(raw) as BookingInput;
  const { settings } = await ensureClinicState();
  const doctor = await getDoctor(input.doctorId);
  const slots = await getSlotsForDate(settings, doctor._id, input.preferredDate);
  const availableSlots = slots.filter((slot) => slot.available);

  if (!availableSlots.length) {
    throw new Error("No appointment slots are available for the selected date.");
  }

  const normalizedPhone = normalizePhone(input.phone);
  let lastError: unknown;

  for (const slot of availableSlots) {
    const lock = await reserveSlot(doctor._id, input.preferredDate, slot);
    if (!lock) {
      continue;
    }

    try {
      const user = await User.findOneAndUpdate(
        { normalizedPhone },
        {
          $set: {
            name: input.name,
            phone: input.phone,
            normalizedPhone,
            age: input.age,
            gender: input.gender,
            email: input.email || undefined
          }
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      const tokenNumber = await nextCounter(doctor._id, input.preferredDate);
      const appointmentId = `A${input.preferredDate.replaceAll("-", "")}${String(tokenNumber).padStart(3, "0")}`;
      const queuePosition = await queuePositionForSlot(doctor._id, input.preferredDate, slot.start);

      const appointment = await Appointment.create({
        appointmentId,
        tokenNumber,
        queuePosition,
        userId: user._id,
        doctorId: doctor._id,
        doctorName: doctor.name,
        patient: {
          name: input.name,
          age: input.age,
          gender: input.gender,
          phone: input.phone,
          normalizedPhone,
          email: input.email || undefined,
          concern: input.concern
        },
        preferredDate: input.preferredDate,
        scheduledDate: input.preferredDate,
        slotStart: slot.start,
        slotEnd: slot.end,
        status: "confirmed",
        source: input.source || "website",
        isSlotActive: true
      });

      await confirmSlot(lock._id, appointmentId);
      await sendAppointmentWhatsApp(appointment, settings, "booking_confirmation");

      return publicAppointment(appointment);
    } catch (error) {
      lastError = error;
      await SlotLock.updateOne(
        { _id: lock._id, appointmentId: { $exists: false } },
        { $set: { status: "released" }, $unset: { holdExpiresAt: "" } }
      );

      if (isDuplicateKey(error)) {
        continue;
      }

      throw error;
    }
  }

  if (lastError) {
    throw lastError;
  }

  throw new Error("The selected slots were just booked. Please refresh and try another date.");
}

export async function listAppointments(options: {
  date?: string;
  search?: string;
  status?: AppointmentStatus;
}) {
  await ensureClinicState();
  const query: Record<string, unknown> = {};

  if (options.date) {
    query.scheduledDate = options.date;
  }

  if (options.status) {
    query.status = options.status;
  }

  if (options.search) {
    const normalized = normalizePhone(options.search);
    query.$or = [
      { "patient.normalizedPhone": new RegExp(normalized, "i") },
      { "patient.name": new RegExp(options.search, "i") },
      { appointmentId: new RegExp(options.search, "i") }
    ];
  }

  const appointments = await Appointment.find(query)
    .sort({ scheduledDate: 1, slotStart: 1, tokenNumber: 1 })
    .limit(300)
    .lean();

  return appointments.map((appointment) => ({
    id: appointment._id.toString(),
    appointmentId: appointment.appointmentId,
    tokenNumber: appointment.tokenNumber,
    queuePosition: appointment.queuePosition,
    patient: appointment.patient,
    doctorName: appointment.doctorName,
    scheduledDate: appointment.scheduledDate,
    displayDate: formatDisplayDate(appointment.scheduledDate),
    slotStart: appointment.slotStart,
    slotEnd: appointment.slotEnd,
    displaySlot: formatDisplaySlot(appointment.slotStart, appointment.slotEnd),
    status: appointment.status,
    createdAt: appointment.createdAt
  }));
}

export async function trackAppointment(input: { phone: string; appointmentId?: string }) {
  await ensureClinicState();
  const normalizedPhone = normalizePhone(input.phone);
  const query: Record<string, unknown> = {
    "patient.normalizedPhone": normalizedPhone
  };

  if (input.appointmentId) {
    query.appointmentId = input.appointmentId.replace(/^#/, "");
  }

  const appointments = await Appointment.find(query)
    .sort({ scheduledDate: -1, slotStart: -1 })
    .limit(input.appointmentId ? 1 : 5);

  if (!appointments.length) {
    throw new Error("No appointment found for the provided details.");
  }

  return appointments.map(publicAppointment);
}

export async function cancelAppointment(appointmentId: string, phone: string) {
  const { settings } = await ensureClinicState();
  const normalizedPhone = normalizePhone(phone);
  const appointment = await Appointment.findOne({
    appointmentId: appointmentId.replace(/^#/, ""),
    "patient.normalizedPhone": normalizedPhone
  });

  if (!appointment) {
    throw new Error("Appointment not found.");
  }

  if (appointment.status === "cancelled") {
    return publicAppointment(appointment);
  }

  appointment.status = "cancelled";
  appointment.isSlotActive = false;
  appointment.cancelledAt = new Date();
  await appointment.save();
  await releaseSlot(appointment.doctorId, appointment.scheduledDate, appointment.slotStart);
  await sendAppointmentWhatsApp(appointment, settings, "cancellation");

  return publicAppointment(appointment);
}

export async function rescheduleAppointment(appointmentId: string, input: { phone: string; preferredDate: string }) {
  const { settings } = await ensureClinicState();
  const normalizedPhone = normalizePhone(input.phone);
  const appointment = await Appointment.findOne({
    appointmentId: appointmentId.replace(/^#/, ""),
    "patient.normalizedPhone": normalizedPhone,
    status: { $ne: "cancelled" }
  });

  if (!appointment) {
    throw new Error("Appointment not found or already cancelled.");
  }

  const slots = await getSlotsForDate(settings, appointment.doctorId, input.preferredDate);
  const availableSlots = slots.filter((slot) => slot.available);

  if (!availableSlots.length) {
    throw new Error("No appointment slots are available for the selected date.");
  }

  const oldDate = appointment.scheduledDate;
  const oldStart = appointment.slotStart;
  const oldEnd = appointment.slotEnd;

  for (const slot of availableSlots) {
    const lock = await reserveSlot(appointment.doctorId, input.preferredDate, slot);
    if (!lock) {
      continue;
    }

    try {
      appointment.scheduledDate = input.preferredDate;
      appointment.preferredDate = input.preferredDate;
      appointment.slotStart = slot.start;
      appointment.slotEnd = slot.end;
      appointment.status = "confirmed";
      appointment.isSlotActive = true;
      appointment.queuePosition = await queuePositionForSlot(
        appointment.doctorId,
        input.preferredDate,
        slot.start
      );
      appointment.rescheduleHistory.push({
        fromDate: oldDate,
        fromStart: oldStart,
        fromEnd: oldEnd,
        toDate: input.preferredDate,
        toStart: slot.start,
        toEnd: slot.end,
        at: new Date()
      });
      await appointment.save();
      await confirmSlot(lock._id, appointment.appointmentId);
      await releaseSlot(appointment.doctorId, oldDate, oldStart);
      await sendAppointmentWhatsApp(appointment, settings, "reschedule");
      return publicAppointment(appointment);
    } catch (error) {
      await SlotLock.updateOne(
        { _id: lock._id, appointmentId: { $exists: false } },
        { $set: { status: "released" }, $unset: { holdExpiresAt: "" } }
      );
      if (isDuplicateKey(error)) {
        continue;
      }
      throw error;
    }
  }

  throw new Error("The selected slots were just booked. Please try another date.");
}

export async function updateAppointmentStatus(appointmentId: string, status: AppointmentStatus) {
  await ensureClinicState();
  const appointment = await Appointment.findOne({ appointmentId });
  if (!appointment) {
    throw new Error("Appointment not found.");
  }

  appointment.status = status;
  if (status === "cancelled") {
    appointment.isSlotActive = false;
    appointment.cancelledAt = new Date();
    await releaseSlot(appointment.doctorId, appointment.scheduledDate, appointment.slotStart);
  }

  if (status === "completed") {
    appointment.completedAt = new Date();
  }

  if (status === "pending" || status === "confirmed") {
    appointment.isSlotActive = true;
    await SlotLock.updateOne(
      { _id: slotKey(appointment.doctorId.toString(), appointment.scheduledDate, appointment.slotStart) },
      {
        $set: {
          doctorId: appointment.doctorId,
          date: appointment.scheduledDate,
          start: appointment.slotStart,
          end: appointment.slotEnd,
          status: "confirmed",
          appointmentId: appointment.appointmentId
        }
      },
      { upsert: true }
    );
  }

  await appointment.save();
  return publicAppointment(appointment);
}

export async function analyticsForDate(date?: string) {
  await ensureClinicState();
  const targetDate = date || todayInTimeZone();
  const [appointments, sentNotifications, failedNotifications] = await Promise.all([
    Appointment.find({ scheduledDate: targetDate }).lean(),
    Notification.countDocuments({ status: "sent" }),
    Notification.countDocuments({ status: "failed" })
  ]);

  const active = appointments.filter((appointment) => appointment.status !== "cancelled");

  return {
    date: targetDate,
    total: appointments.length,
    active: active.length,
    completed: appointments.filter((appointment) => appointment.status === "completed").length,
    cancelled: appointments.filter((appointment) => appointment.status === "cancelled").length,
    pending: appointments.filter((appointment) => appointment.status === "pending").length,
    confirmed: appointments.filter((appointment) => appointment.status === "confirmed").length,
    nextQueue:
      active
        .filter((appointment) => appointment.status !== "completed")
        .sort((a, b) => a.slotStart.localeCompare(b.slotStart))[0]?.appointmentId || null,
    notifications: {
      sent: sentNotifications,
      failed: failedNotifications
    }
  };
}

export async function appointmentsDueForReminder() {
  const { settings } = await ensureClinicState();
  const today = todayInTimeZone(settings.timeZone);
  const appointments = await Appointment.find({
    scheduledDate: { $gte: today },
    status: "confirmed",
    reminderSentAt: { $exists: false }
  }).limit(200);

  const now = Date.now();
  const due = appointments.filter((appointment) => {
    const scheduled = new Date(`${appointment.scheduledDate}T${appointment.slotStart}:00+05:30`).getTime();
    const minutesUntil = (scheduled - now) / 60000;
    return minutesUntil <= settings.reminderMinutesBefore && minutesUntil > 0;
  });

  for (const appointment of due) {
    await sendAppointmentWhatsApp(appointment, settings, "appointment_reminder");
    appointment.reminderSentAt = new Date();
    await appointment.save();
  }

  return { checked: appointments.length, sent: due.length };
}
