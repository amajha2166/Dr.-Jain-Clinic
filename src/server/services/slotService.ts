import { Types } from "mongoose";
import {
  addDaysToDateKey,
  compareDateKeys,
  currentMinutesInTimeZone,
  dayOfWeek,
  formatDisplaySlot,
  minutesToTime,
  slotKey,
  timeToMinutes,
  todayInTimeZone
} from "@/lib/dates";
import { Appointment } from "@/models/Appointment";
import type { ClinicSettingsDocument } from "@/models/ClinicSettings";
import { SlotLock } from "@/models/SlotLock";
import type { TimeSlot } from "@/types/api";

type BasicSlot = Omit<TimeSlot, "available">;

export function generateSlots(settings: ClinicSettingsDocument, date: string): BasicSlot[] {
  if (settings.bookingsPaused || settings.holidays.includes(date)) {
    return [];
  }

  if (!settings.workingDays.includes(dayOfWeek(date))) {
    return [];
  }

  const today = todayInTimeZone(settings.timeZone);
  const lastBookable = addDaysToDateKey(today, settings.maxAdvanceDays);
  if (compareDateKeys(date, today) < 0 || compareDateKeys(date, lastBookable) > 0) {
    return [];
  }

  const start = timeToMinutes(settings.openingTime);
  const end = timeToMinutes(settings.closingTime);
  const currentMinutes = date === today ? currentMinutesInTimeZone(settings.timeZone) : -1;
  const slots: BasicSlot[] = [];

  for (let cursor = start; cursor + settings.slotDuration <= end; cursor += settings.slotDuration) {
    if (cursor <= currentMinutes) {
      continue;
    }

    const slotStart = minutesToTime(cursor);
    const slotEnd = minutesToTime(cursor + settings.slotDuration);
    slots.push({
      start: slotStart,
      end: slotEnd,
      label: formatDisplaySlot(slotStart, slotEnd)
    });
  }

  return slots;
}

export async function getSlotsForDate(
  settings: ClinicSettingsDocument,
  doctorId: string | Types.ObjectId,
  date: string
) {
  const slots = generateSlots(settings, date);
  if (!slots.length) {
    return [];
  }

  const doctorObjectId = new Types.ObjectId(doctorId.toString());
  const [locks, appointments] = await Promise.all([
    SlotLock.find({
      doctorId: doctorObjectId,
      date,
      status: { $in: ["reserved", "confirmed"] }
    }).lean(),
    Appointment.find({
      doctorId: doctorObjectId,
      scheduledDate: date,
      isSlotActive: true
    })
      .select("slotStart")
      .lean()
  ]);

  const busy = new Set([
    ...locks.map((lock) => lock.start),
    ...appointments.map((appointment) => appointment.slotStart)
  ]);

  return slots.map((slot) => ({
    ...slot,
    available: !busy.has(slot.start)
  }));
}

export async function reserveSlot(
  doctorId: string | Types.ObjectId,
  date: string,
  slot: BasicSlot
) {
  const doctorObjectId = new Types.ObjectId(doctorId.toString());
  const key = slotKey(doctorObjectId.toString(), date, slot.start);
  const holdExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

  try {
    return await SlotLock.findOneAndUpdate(
      {
        _id: key,
        $or: [{ status: { $in: ["released", "expired"] } }, { holdExpiresAt: { $lt: new Date() } }]
      },
      {
        $set: {
          doctorId: doctorObjectId,
          date,
          start: slot.start,
          end: slot.end,
          status: "reserved",
          holdExpiresAt
        },
        $unset: { appointmentId: "" }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && error.code === 11000) {
      return null;
    }
    throw error;
  }
}

export async function confirmSlot(lockId: string, appointmentId: string) {
  await SlotLock.updateOne(
    { _id: lockId },
    {
      $set: {
        status: "confirmed",
        appointmentId
      },
      $unset: { holdExpiresAt: "" }
    }
  );
}

export async function releaseSlot(doctorId: string | Types.ObjectId, date: string, start: string) {
  await SlotLock.updateOne(
    { _id: slotKey(doctorId.toString(), date, start) },
    {
      $set: { status: "released" },
      $unset: { appointmentId: "", holdExpiresAt: "" }
    }
  );
}
