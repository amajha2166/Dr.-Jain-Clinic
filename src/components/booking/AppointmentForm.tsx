"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CalendarClock, CheckCircle2, Loader2, UserRound } from "lucide-react";
import type { TimeSlot } from "@/types/api";

type DoctorOption = {
  id: string;
  name: string;
  specialty: string;
};

type Confirmation = {
  appointmentId: string;
  tokenNumber: number;
  queuePosition: number;
  patientName: string;
  displayDate: string;
  displaySlot: string;
  doctorName: string;
  status: string;
};

type AppointmentFormProps = {
  initialConcern?: string;
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function AppointmentForm({ initialConcern = "" }: AppointmentFormProps) {
  const [doctors, setDoctors] = useState<DoctorOption[]>([]);
  const [doctorId, setDoctorId] = useState("");
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "female",
    phone: "",
    email: "",
    concern: initialConcern,
    preferredDate: todayKey()
  });

  const availableSlots = useMemo(() => slots.filter((slot) => slot.available), [slots]);
  const nextSlot = availableSlots[0];

  useEffect(() => {
    let active = true;
    fetch("/api/doctors", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Could not load doctors.");
        }
        return data;
      })
      .then((data) => {
        if (!active) {
          return;
        }
        setDoctors(data.doctors || []);
        setDoctorId(data.doctors?.[0]?.id || "");
      })
      .catch((requestError) =>
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not load doctors. Please try again."
        )
      );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!form.preferredDate || !doctorId) {
      return;
    }

    const controller = new AbortController();
    setLoadingSlots(true);
    setError("");

    fetch(`/api/appointments/availability?date=${form.preferredDate}&doctorId=${doctorId}`, {
      cache: "no-store",
      signal: controller.signal
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
          setSlots([]);
          return;
        }
        setSlots(data.slots || []);
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") {
          setError("Could not load live slots.");
        }
      })
      .finally(() => setLoadingSlots(false));

    return () => controller.abort();
  }, [form.preferredDate, doctorId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setConfirmation(null);

    const response = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        age: Number(form.age),
        doctorId,
        source: "website"
      })
    });
    const data = await response.json();
    setSubmitting(false);

    if (!response.ok) {
      setError(data.error || "Booking failed. Please try another date.");
      return;
    }

    setConfirmation(data.appointment);
    setSlots((current) =>
      current.map((slot) =>
        slot.start === data.appointment.slotStart ? { ...slot, available: false } : slot
      )
    );
  }

  function update(name: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  if (confirmation) {
    return (
      <motion.div
        className="rounded-[2rem] border border-clinic-line bg-white p-6 shadow-premium sm:p-8"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="grid h-16 w-16 place-items-center rounded-full bg-clinic-mint text-clinic-teal">
          <CheckCircle2 size={34} />
        </div>
        <h2 className="mt-6 text-3xl font-semibold text-clinic-ink">Appointment confirmed.</h2>
        <p className="mt-3 text-sm leading-6 text-clinic-slate">
          WhatsApp confirmation has been queued with the appointment number, date, time slot,
          address and arrival reminder.
        </p>
        <div className="mt-6 grid gap-3 rounded-3xl bg-clinic-cloud p-5 text-sm">
          <span className="flex justify-between gap-4">
            <strong>Appointment Number</strong>
            <span>#{confirmation.appointmentId}</span>
          </span>
          <span className="flex justify-between gap-4">
            <strong>Token</strong>
            <span>{confirmation.tokenNumber}</span>
          </span>
          <span className="flex justify-between gap-4">
            <strong>Queue Position</strong>
            <span>{confirmation.queuePosition}</span>
          </span>
          <span className="flex justify-between gap-4">
            <strong>Date</strong>
            <span>{confirmation.displayDate}</span>
          </span>
          <span className="flex justify-between gap-4">
            <strong>Time</strong>
            <span>{confirmation.displaySlot}</span>
          </span>
          <span className="flex justify-between gap-4">
            <strong>Doctor</strong>
            <span>{confirmation.doctorName}</span>
          </span>
        </div>
        <button
          type="button"
          className="mt-6 rounded-full bg-clinic-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-clinic-teal"
          onClick={() => setConfirmation(null)}
        >
          Book Another Appointment
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-[2rem] border border-clinic-line bg-white p-5 shadow-premium sm:p-8">
      <div className="mb-7 flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-clinic-mint text-clinic-teal">
          <CalendarClock size={24} />
        </span>
        <div>
          <h2 className="text-2xl font-semibold text-clinic-ink">Book appointment</h2>
          <p className="text-sm text-clinic-slate">The system assigns the next available slot.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium text-clinic-ink">
          Full Name
          <input className="form-input" value={form.name} onChange={(event) => update("name", event.target.value)} required />
        </label>
        <label className="grid gap-2 text-sm font-medium text-clinic-ink">
          Age
          <input
            className="form-input"
            type="number"
            min="0"
            max="120"
            value={form.age}
            onChange={(event) => update("age", event.target.value)}
            required
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-clinic-ink">
          Gender
          <select className="form-input" value={form.gender} onChange={(event) => update("gender", event.target.value)}>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
            <option value="prefer_not_to_say">Prefer not to say</option>
          </select>
        </label>
        <label className="grid gap-2 text-sm font-medium text-clinic-ink">
          Phone Number
          <input className="form-input" value={form.phone} onChange={(event) => update("phone", event.target.value)} required />
        </label>
        <label className="grid gap-2 text-sm font-medium text-clinic-ink">
          Email
          <input className="form-input" type="email" value={form.email} onChange={(event) => update("email", event.target.value)} />
        </label>
        <label className="grid gap-2 text-sm font-medium text-clinic-ink">
          Preferred Date
          <input
            className="form-input"
            type="date"
            min={todayKey()}
            value={form.preferredDate}
            onChange={(event) => update("preferredDate", event.target.value)}
            required
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-clinic-ink md:col-span-2">
          Doctor
          <select className="form-input" value={doctorId} onChange={(event) => setDoctorId(event.target.value)}>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.name} - {doctor.specialty}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm font-medium text-clinic-ink md:col-span-2">
          Problem / Concern
          <textarea
            className="form-input min-h-28 resize-y"
            value={form.concern}
            onChange={(event) => update("concern", event.target.value)}
            required
          />
        </label>
      </div>

      <div className="mt-5 rounded-3xl bg-clinic-cloud p-4">
        {loadingSlots ? (
          <p className="flex items-center gap-2 text-sm text-clinic-slate">
            <Loader2 className="animate-spin" size={16} />
            Checking live availability
          </p>
        ) : nextSlot ? (
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-clinic-ink">Next available slot</p>
              <p className="text-sm text-clinic-slate">{nextSlot.label}</p>
            </div>
            <span className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-clinic-teal">
              {availableSlots.length} slots open
            </span>
          </div>
        ) : (
          <p className="text-sm text-clinic-slate">No live slots available for this date.</p>
        )}
      </div>

      {error ? <p className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting || !nextSlot}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-clinic-teal px-6 py-4 text-sm font-semibold text-white shadow-premium transition hover:-translate-y-0.5 hover:bg-clinic-ink disabled:translate-y-0 disabled:opacity-55"
      >
        {submitting ? <Loader2 className="animate-spin" size={18} /> : <UserRound size={18} />}
        Confirm Appointment
      </button>
    </form>
  );
}
