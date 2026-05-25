import { fail, ok } from "@/lib/http";
import { availabilitySchema } from "@/server/validators/appointment";
import { getAvailability } from "@/server/services/appointmentService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const input = availabilitySchema.parse({
      date: searchParams.get("date"),
      doctorId: searchParams.get("doctorId") || undefined
    });
    const availability = await getAvailability(input);
    return ok(availability);
  } catch (error) {
    return fail(error, 400);
  }
}
