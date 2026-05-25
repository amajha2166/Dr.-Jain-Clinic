import { fail, ok } from "@/lib/http";
import { Doctor } from "@/models/Doctor";
import { doctorSchema } from "@/server/validators/admin";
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
    const doctors = await Doctor.find().sort({ createdAt: 1 }).lean();
    return ok({ doctors });
  } catch (error) {
    return fail(error, 500);
  }
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return fail(new Error("Unauthorized."), 401);
  }

  try {
    await ensureClinicState();
    const input = doctorSchema.parse(await request.json());
    const doctor = await Doctor.create(input);
    return ok({ doctor }, { status: 201 });
  } catch (error) {
    return fail(error, 400);
  }
}
