import { fail, ok } from "@/lib/http";
import { trackSchema } from "@/server/validators/appointment";
import { trackAppointment } from "@/server/services/appointmentService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const input = trackSchema.parse({
      phone: searchParams.get("phone"),
      appointmentId: searchParams.get("appointmentId") || undefined
    });
    const appointments = await trackAppointment(input);
    return ok({ appointments });
  } catch (error) {
    return fail(error, 404);
  }
}
