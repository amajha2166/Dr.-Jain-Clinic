"use client";

import { FormEvent, useState } from "react";
import { Loader2, Search, XCircle } from "lucide-react";

type TrackedAppointment = {
  appointmentId: string;
  tokenNumber: number;
  queuePosition: number;
  patientName: string;
  displayDate: string;
  displaySlot: string;
  doctorName: string;
  status: string;
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function TrackingLookup() {
  const [phone, setPhone] = useState("");
  const [appointmentId, setAppointmentId] = useState("");
  const [rescheduleDate, setRescheduleDate] = useState(todayKey());
  const [appointments, setAppointments] = useState<TrackedAppointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function search(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ phone });
    if (appointmentId) {
      params.set("appointmentId", appointmentId);
    }
    const response = await fetch(`/api/appointments/track?${params.toString()}`, { cache: "no-store" });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.error || "No appointment found.");
      setAppointments([]);
      return;
    }

    setAppointments(data.appointments || []);
  }

  async function cancel(id: string) {
    setLoading(true);
    const response = await fetch(`/api/appointments/${id}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone })
    });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.error || "Could not cancel appointment.");
      return;
    }

    await search();
  }

  async function reschedule(id: string) {
    setLoading(true);
    const response = await fetch(`/api/appointments/${id}/reschedule`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, preferredDate: rescheduleDate })
    });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.error || "Could not reschedule appointment.");
      return;
    }

    await search();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <form onSubmit={search} className="rounded-[2rem] border border-clinic-line bg-white p-6 shadow-premium">
        <h2 className="text-2xl font-semibold text-clinic-ink">Find your appointment</h2>
        <div className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm font-medium text-clinic-ink">
            Phone Number
            <input className="form-input" value={phone} onChange={(event) => setPhone(event.target.value)} required />
          </label>
          <label className="grid gap-2 text-sm font-medium text-clinic-ink">
            Appointment ID
            <input
              className="form-input"
              placeholder="Optional"
              value={appointmentId}
              onChange={(event) => setAppointmentId(event.target.value)}
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-clinic-teal px-6 py-4 text-sm font-semibold text-white transition hover:bg-clinic-ink disabled:opacity-60"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />}
            Search Appointment
          </button>
        </div>
        {error ? <p className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      </form>

      <div className="grid gap-4">
        {appointments.length ? (
          appointments.map((appointment) => (
            <article key={appointment.appointmentId} className="rounded-[2rem] border border-clinic-line bg-white p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-clinic-teal">
                    #{appointment.appointmentId}
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold text-clinic-ink">
                    {appointment.patientName}
                  </h3>
                  <p className="mt-2 text-sm text-clinic-slate">
                    {appointment.displayDate} at {appointment.displaySlot}
                  </p>
                </div>
                <span className="h-fit rounded-full bg-clinic-mint px-4 py-2 text-xs font-semibold uppercase text-clinic-teal">
                  {appointment.status}
                </span>
              </div>
              <div className="mt-5 grid gap-3 rounded-3xl bg-clinic-cloud p-4 text-sm sm:grid-cols-3">
                <span>Token: {appointment.tokenNumber}</span>
                <span>Queue: {appointment.queuePosition}</span>
                <span>{appointment.doctorName}</span>
              </div>
              {appointment.status !== "cancelled" ? (
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <input
                    type="date"
                    min={todayKey()}
                    className="form-input sm:max-w-56"
                    value={rescheduleDate}
                    onChange={(event) => setRescheduleDate(event.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => reschedule(appointment.appointmentId)}
                    className="rounded-full border border-clinic-line px-5 py-3 text-sm font-semibold text-clinic-ink transition hover:border-clinic-teal"
                  >
                    Reschedule
                  </button>
                  <button
                    type="button"
                    onClick={() => cancel(appointment.appointmentId)}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-red-50 px-5 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                  >
                    <XCircle size={18} />
                    Cancel
                  </button>
                </div>
              ) : null}
            </article>
          ))
        ) : (
          <div className="rounded-[2rem] border border-dashed border-clinic-line bg-white p-8 text-center text-clinic-slate">
            Appointment details will appear here.
          </div>
        )}
      </div>
    </div>
  );
}
