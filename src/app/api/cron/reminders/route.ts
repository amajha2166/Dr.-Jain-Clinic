import { fail, ok } from "@/lib/http";
import { appointmentsDueForReminder } from "@/server/services/appointmentService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const expected = process.env.CRON_SECRET;
  const provided = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

  if (!expected || provided !== expected) {
    return fail(new Error("Unauthorized."), 401);
  }

  try {
    const result = await appointmentsDueForReminder();
    return ok(result);
  } catch (error) {
    return fail(error, 500);
  }
}
