import { fail, ok } from "@/lib/http";
import { Notification } from "@/models/Notification";
import { requireAdmin } from "@/server/services/authService";
import { ensureClinicState } from "@/server/services/clinicService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return fail(new Error("Unauthorized."), 401);
  }

  try {
    await ensureClinicState();
    const notifications = await Notification.find().sort({ createdAt: -1 }).limit(60).lean();
    return ok({ notifications });
  } catch (error) {
    return fail(error, 500);
  }
}
