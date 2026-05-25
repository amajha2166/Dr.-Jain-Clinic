import { fail, ok } from "@/lib/http";
import { requireAdmin } from "@/server/services/authService";
import { analyticsForDate } from "@/server/services/appointmentService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return fail(new Error("Unauthorized."), 401);
  }

  try {
    const { searchParams } = new URL(request.url);
    const analytics = await analyticsForDate(searchParams.get("date") || undefined);
    return ok({ analytics });
  } catch (error) {
    return fail(error, 400);
  }
}
