import { fail, ok } from "@/lib/http";
import { cancelSchema } from "@/server/validators/appointment";
import { cancelAppointment } from "@/server/services/appointmentService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const input = cancelSchema.parse(await request.json());
    const appointment = await cancelAppointment(params.id, input.phone);
    return ok({ appointment });
  } catch (error) {
    return fail(error, 400);
  }
}
