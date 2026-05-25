import { fail, ok } from "@/lib/http";
import { requireAdmin } from "@/server/services/authService";
import { listAppointments } from "@/server/services/appointmentService";
import type { AppointmentStatus } from "@/types/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return fail(new Error("Unauthorized."), 401);
  }

  try {
    const { searchParams } = new URL(request.url);
    const appointments = await listAppointments({
      date: searchParams.get("date") || undefined,
      search: searchParams.get("search") || undefined,
      status: (searchParams.get("status") || undefined) as AppointmentStatus | undefined
    });
    return ok({ appointments });
  } catch (error) {
    return fail(error, 400);
  }
}
