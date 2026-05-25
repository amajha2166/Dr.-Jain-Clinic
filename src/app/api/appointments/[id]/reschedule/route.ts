import { fail, ok } from "@/lib/http";
import { rescheduleSchema } from "@/server/validators/appointment";
import { rescheduleAppointment } from "@/server/services/appointmentService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const input = rescheduleSchema.parse(await request.json());
    const appointment = await rescheduleAppointment(params.id, input);
    return ok({ appointment });
  } catch (error) {
    return fail(error, 400);
  }
}
