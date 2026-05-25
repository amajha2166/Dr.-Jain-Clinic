"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  CalendarDays,
  Download,
  Loader2,
  LogOut,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  Search,
  Settings,
  UserRound
} from "lucide-react";
import type { AppointmentStatus } from "@/types/api";

type Appointment = {
  id: string;
  appointmentId: string;
  tokenNumber: number;
  queuePosition: number;
  patient: {
    name: string;
    phone: string;
    age: number;
    gender: string;
    concern: string;
  };
  doctorName: string;
  scheduledDate: string;
  displayDate: string;
  displaySlot: string;
  status: AppointmentStatus;
};

type Analytics = {
  total: number;
  active: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  nextQueue: string | null;
  notifications: { sent: number; failed: number };
};

type SettingsDraft = {
  openingTime: string;
  closingTime: string;
  slotDuration: number;
  bookingsPaused: boolean;
  holidaysText: string;
  workingDaysText: string;
  maxAdvanceDays: number;
  timeZone: string;
  clinicAddress: string;
  mapsLink: string;
  whatsappNumber: string;
  reminderMinutesBefore: number;
};

type Doctor = {
  _id: string;
  name: string;
  slug: string;
  specialty: string;
  bio?: string;
  avatarUrl?: string;
  active: boolean;
};

type NotificationLog = {
  _id: string;
  appointmentId?: string;
  recipient: string;
  channel: string;
  template: string;
  provider: string;
  status: string;
  error?: string;
  createdAt: string;
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function blankSettings(): SettingsDraft {
  return {
    openingTime: "10:00",
    closingTime: "19:00",
    slotDuration: 20,
    bookingsPaused: false,
    holidaysText: "",
    workingDaysText: "1,2,3,4,5,6",
    maxAdvanceDays: 45,
    timeZone: "Asia/Kolkata",
    clinicAddress: "",
    mapsLink: "",
    whatsappNumber: "",
    reminderMinutesBefore: 120
  };
}

export function AdminDashboard() {
  const router = useRouter();
  const [date, setDate] = useState(todayKey());
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [settings, setSettings] = useState<SettingsDraft>(blankSettings);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);
  const [doctorDraft, setDoctorDraft] = useState({
    name: "",
    slug: "",
    specialty: "",
    bio: "",
    avatarUrl: "",
    active: true
  });

  const query = useMemo(() => {
    const params = new URLSearchParams({ date });
    if (search) {
      params.set("search", search);
    }
    return params.toString();
  }, [date, search]);

  async function load(silent = false) {
    if (!silent) {
      setLoading(true);
    }
    setError("");

    const [analyticsResponse, appointmentsResponse, settingsResponse, doctorsResponse, notificationsResponse] =
      await Promise.all([
        fetch(`/api/admin/analytics?date=${date}`, { cache: "no-store" }),
        fetch(`/api/admin/appointments?${query}`, { cache: "no-store" }),
        fetch("/api/admin/settings", { cache: "no-store" }),
        fetch("/api/admin/doctors", { cache: "no-store" }),
        fetch("/api/admin/notifications", { cache: "no-store" })
      ]);

    if ([analyticsResponse, appointmentsResponse, settingsResponse].some((response) => response.status === 401)) {
      router.push("/admin/login");
      return;
    }

    const [analyticsData, appointmentsData, settingsData, doctorsData, notificationsData] = await Promise.all([
      analyticsResponse.json(),
      appointmentsResponse.json(),
      settingsResponse.json(),
      doctorsResponse.json(),
      notificationsResponse.json()
    ]);

    setAnalytics(analyticsData.analytics);
    setAppointments(appointmentsData.appointments || []);
    setDoctors(doctorsData.doctors || []);
    setNotifications(notificationsData.notifications || []);

    if (settingsData.settings) {
      const value = settingsData.settings;
      setSettings({
        openingTime: value.openingTime,
        closingTime: value.closingTime,
        slotDuration: value.slotDuration,
        bookingsPaused: value.bookingsPaused,
        holidaysText: (value.holidays || []).join("\n"),
        workingDaysText: (value.workingDays || []).join(","),
        maxAdvanceDays: value.maxAdvanceDays,
        timeZone: value.timeZone,
        clinicAddress: value.clinicAddress,
        mapsLink: value.mapsLink,
        whatsappNumber: value.whatsappNumber,
        reminderMinutesBefore: value.reminderMinutesBefore
      });
    }

    setLoading(false);
  }

  useEffect(() => {
    load();
    const interval = window.setInterval(() => load(true), 15000);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  async function updateStatus(appointmentId: string, status: AppointmentStatus) {
    await fetch(`/api/admin/appointments/${appointmentId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    await load(true);
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...settings,
        holidays: settings.holidaysText
          .split(/[\n,]/)
          .map((value) => value.trim())
          .filter(Boolean),
        workingDays: settings.workingDaysText
          .split(",")
          .map((value) => Number(value.trim()))
          .filter((value) => Number.isFinite(value)),
        slotDuration: Number(settings.slotDuration),
        maxAdvanceDays: Number(settings.maxAdvanceDays),
        reminderMinutesBefore: Number(settings.reminderMinutesBefore)
      })
    });
    const data = await response.json();
    setSaving(false);

    if (!response.ok) {
      setError(data.error || "Could not save settings.");
      return;
    }

    await load(true);
  }

  async function createDoctor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/admin/doctors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(doctorDraft)
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Could not create doctor.");
      return;
    }
    setDoctorDraft({ name: "", slug: "", specialty: "", bio: "", avatarUrl: "", active: true });
    await load(true);
  }

  async function toggleDoctor(doctor: Doctor) {
    await fetch(`/api/admin/doctors/${doctor._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !doctor.active })
    });
    await load(true);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }

  const cards = [
    { label: "Total", value: analytics?.total ?? 0, icon: BarChart3 },
    { label: "Active", value: analytics?.active ?? 0, icon: CalendarDays },
    { label: "Completed", value: analytics?.completed ?? 0, icon: PlayCircle },
    { label: "Cancelled", value: analytics?.cancelled ?? 0, icon: PauseCircle }
  ];

  return (
    <div className="section-shell py-10">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-clinic-teal">
            Admin dashboard
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-clinic-ink sm:text-5xl">
            Live clinic operations.
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => load()}
            className="inline-flex items-center gap-2 rounded-full border border-clinic-line bg-white px-4 py-3 text-sm font-semibold text-clinic-ink"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-full bg-clinic-ink px-4 py-3 text-sm font-semibold text-white"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </div>

      {error ? <p className="mt-5 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <article key={card.label} className="rounded-3xl bg-white p-5 shadow-sm">
            <card.icon className="text-clinic-teal" size={22} />
            <p className="mt-4 text-sm text-clinic-slate">{card.label}</p>
            <p className="mt-1 text-3xl font-semibold text-clinic-ink">{card.value}</p>
          </article>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-[2rem] bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-semibold text-clinic-ink">Daily appointments</h2>
              <p className="text-sm text-clinic-slate">Next queue: {analytics?.nextQueue || "none"}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input className="form-input sm:w-44" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
              <label className="relative">
                <Search className="pointer-events-none absolute left-3 top-3.5 text-clinic-slate" size={17} />
                <input
                  className="form-input pl-10 sm:w-56"
                  placeholder="Name, phone, ID"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={`/api/admin/appointments/export?date=${date}&format=csv`}
              className="inline-flex items-center gap-2 rounded-full bg-clinic-cloud px-4 py-2 text-sm font-semibold text-clinic-ink"
            >
              <Download size={16} />
              CSV
            </a>
            <a
              href={`/api/admin/appointments/export?date=${date}&format=pdf`}
              className="inline-flex items-center gap-2 rounded-full bg-clinic-cloud px-4 py-2 text-sm font-semibold text-clinic-ink"
            >
              <Download size={16} />
              PDF
            </a>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.14em] text-clinic-slate">
                <tr>
                  <th className="px-3 py-3">Token</th>
                  <th className="px-3 py-3">Patient</th>
                  <th className="px-3 py-3">Slot</th>
                  <th className="px-3 py-3">Concern</th>
                  <th className="px-3 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-clinic-line">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-10 text-center text-clinic-slate">
                      <Loader2 className="mx-auto animate-spin" />
                    </td>
                  </tr>
                ) : appointments.length ? (
                  appointments.map((appointment) => (
                    <tr key={appointment.appointmentId}>
                      <td className="px-3 py-4">
                        <span className="font-semibold text-clinic-ink">#{appointment.appointmentId}</span>
                        <span className="block text-xs text-clinic-slate">
                          Token {appointment.tokenNumber} / Queue {appointment.queuePosition}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        <span className="font-medium text-clinic-ink">{appointment.patient.name}</span>
                        <span className="block text-xs text-clinic-slate">{appointment.patient.phone}</span>
                      </td>
                      <td className="px-3 py-4 text-clinic-slate">{appointment.displaySlot}</td>
                      <td className="max-w-64 px-3 py-4 text-clinic-slate">{appointment.patient.concern}</td>
                      <td className="px-3 py-4">
                        <select
                          className="rounded-full border border-clinic-line bg-white px-3 py-2 text-xs font-semibold"
                          value={appointment.status}
                          onChange={(event) =>
                            updateStatus(appointment.appointmentId, event.target.value as AppointmentStatus)
                          }
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-3 py-10 text-center text-clinic-slate">
                      No appointments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="grid gap-6">
          <section className="rounded-[2rem] bg-clinic-ink p-6 text-white shadow-glass">
            <Bell className="text-clinic-mint" />
            <h2 className="mt-4 text-2xl font-semibold">WhatsApp logs</h2>
            <p className="mt-2 text-sm text-white/65">
              Sent {analytics?.notifications.sent ?? 0} / Failed {analytics?.notifications.failed ?? 0}
            </p>
            <div className="mt-5 grid max-h-80 gap-3 overflow-y-auto pr-1">
              {notifications.map((notification) => (
                <div key={notification._id} className="rounded-2xl bg-white/8 p-3 text-xs">
                  <div className="flex justify-between gap-3">
                    <span>{notification.template.replaceAll("_", " ")}</span>
                    <span className="uppercase">{notification.status}</span>
                  </div>
                  <p className="mt-2 text-white/55">{notification.recipient}</p>
                  {notification.error ? <p className="mt-1 text-red-200">{notification.error}</p> : null}
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <form onSubmit={saveSettings} className="rounded-[2rem] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Settings className="text-clinic-teal" />
            <h2 className="text-2xl font-semibold text-clinic-ink">Clinic settings</h2>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <input className="form-input" type="time" value={settings.openingTime} onChange={(event) => setSettings((v) => ({ ...v, openingTime: event.target.value }))} />
            <input className="form-input" type="time" value={settings.closingTime} onChange={(event) => setSettings((v) => ({ ...v, closingTime: event.target.value }))} />
            <input className="form-input" type="number" value={settings.slotDuration} onChange={(event) => setSettings((v) => ({ ...v, slotDuration: Number(event.target.value) }))} placeholder="Slot duration" />
            <input className="form-input" type="number" value={settings.maxAdvanceDays} onChange={(event) => setSettings((v) => ({ ...v, maxAdvanceDays: Number(event.target.value) }))} placeholder="Advance days" />
            <input className="form-input" value={settings.workingDaysText} onChange={(event) => setSettings((v) => ({ ...v, workingDaysText: event.target.value }))} placeholder="Working days 1,2,3,4,5,6" />
            <input className="form-input" value={settings.timeZone} onChange={(event) => setSettings((v) => ({ ...v, timeZone: event.target.value }))} placeholder="Timezone" />
            <input className="form-input md:col-span-2" value={settings.clinicAddress} onChange={(event) => setSettings((v) => ({ ...v, clinicAddress: event.target.value }))} placeholder="Clinic address" />
            <input className="form-input md:col-span-2" value={settings.mapsLink} onChange={(event) => setSettings((v) => ({ ...v, mapsLink: event.target.value }))} placeholder="Google Maps link" />
            <input className="form-input" value={settings.whatsappNumber} onChange={(event) => setSettings((v) => ({ ...v, whatsappNumber: event.target.value }))} placeholder="WhatsApp number" />
            <input className="form-input" type="number" value={settings.reminderMinutesBefore} onChange={(event) => setSettings((v) => ({ ...v, reminderMinutesBefore: Number(event.target.value) }))} placeholder="Reminder minutes" />
            <textarea className="form-input min-h-24 md:col-span-2" value={settings.holidaysText} onChange={(event) => setSettings((v) => ({ ...v, holidaysText: event.target.value }))} placeholder="Blocked holidays, one YYYY-MM-DD per line" />
            <label className="flex items-center gap-3 rounded-2xl bg-clinic-cloud p-4 text-sm font-semibold text-clinic-ink md:col-span-2">
              <input
                type="checkbox"
                checked={settings.bookingsPaused}
                onChange={(event) => setSettings((v) => ({ ...v, bookingsPaused: event.target.checked }))}
              />
              Pause bookings
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-clinic-teal px-6 py-3 text-sm font-semibold text-white"
          >
            {saving ? <Loader2 className="animate-spin" size={17} /> : <Settings size={17} />}
            Save Settings
          </button>
        </form>

        <section className="rounded-[2rem] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <UserRound className="text-clinic-teal" />
            <h2 className="text-2xl font-semibold text-clinic-ink">Doctors</h2>
          </div>
          <div className="mt-5 grid gap-3">
            {doctors.map((doctor) => (
              <div key={doctor._id} className="flex items-center justify-between gap-3 rounded-2xl bg-clinic-cloud p-4">
                <div>
                  <p className="font-semibold text-clinic-ink">{doctor.name}</p>
                  <p className="text-sm text-clinic-slate">{doctor.specialty}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleDoctor(doctor)}
                  className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-clinic-ink"
                >
                  {doctor.active ? "Active" : "Inactive"}
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={createDoctor} className="mt-6 grid gap-3">
            <input className="form-input" placeholder="Doctor name" value={doctorDraft.name} onChange={(event) => setDoctorDraft((v) => ({ ...v, name: event.target.value }))} />
            <input className="form-input" placeholder="Slug" value={doctorDraft.slug} onChange={(event) => setDoctorDraft((v) => ({ ...v, slug: event.target.value }))} />
            <input className="form-input" placeholder="Specialty" value={doctorDraft.specialty} onChange={(event) => setDoctorDraft((v) => ({ ...v, specialty: event.target.value }))} />
            <textarea className="form-input min-h-20" placeholder="Bio" value={doctorDraft.bio} onChange={(event) => setDoctorDraft((v) => ({ ...v, bio: event.target.value }))} />
            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-full bg-clinic-ink px-6 py-3 text-sm font-semibold text-white">
              <Plus size={17} />
              Add Doctor
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
