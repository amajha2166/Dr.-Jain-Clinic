import { fail, ok } from "@/lib/http";
import { createAppointment } from "@/server/services/appointmentService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const appointment = await createAppointment(body);
    return ok({ appointment }, { status: 201 });
  } catch (error) {
    return fail(error, 400);
  }
}
