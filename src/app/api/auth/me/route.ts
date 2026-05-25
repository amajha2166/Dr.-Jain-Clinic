import { fail, ok } from "@/lib/http";
import { requireAdmin } from "@/server/services/authService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return fail(new Error("Unauthorized."), 401);
  }

  return ok({ admin });
}
