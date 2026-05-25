import { fail, ok } from "@/lib/http";
import { Doctor } from "@/models/Doctor";
import { doctorSchema } from "@/server/validators/admin";
import { requireAdmin } from "@/server/services/authService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) {
    return fail(new Error("Unauthorized."), 401);
  }

  try {
    const params = await context.params;
    const input = doctorSchema.partial().parse(await request.json());
    const doctor = await Doctor.findByIdAndUpdate(params.id, { $set: input }, { new: true });
    if (!doctor) {
      return fail(new Error("Doctor not found."), 404);
    }
    return ok({ doctor });
  } catch (error) {
    return fail(error, 400);
  }
}
