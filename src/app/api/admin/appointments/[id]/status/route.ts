import { fail, ok } from "@/lib/http";
import { statusSchema } from "@/server/validators/appointment";
import { requireAdmin } from "@/server/services/authService";
import { updateAppointmentStatus } from "@/server/services/appointmentService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) {
    return fail(new Error("Unauthorized."), 401);
  }

  try {
    const params = await context.params;
    const input = statusSchema.parse(await request.json());
    const appointment = await updateAppointmentStatus(params.id, input.status);
    return ok({ appointment });
  } catch (error) {
    return fail(error, 400);
  }
}
