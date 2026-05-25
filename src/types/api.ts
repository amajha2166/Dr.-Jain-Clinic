export type ApiError = {
  error: string;
  details?: unknown;
};

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type TimeSlot = {
  start: string;
  end: string;
  label: string;
  available: boolean;
};

export type AppointmentConfirmation = {
  appointmentId: string;
  tokenNumber: number;
  queuePosition: number;
  patientName: string;
  date: string;
  slotStart: string;
  slotEnd: string;
  displaySlot: string;
  doctorName: string;
  status: AppointmentStatus;
};
