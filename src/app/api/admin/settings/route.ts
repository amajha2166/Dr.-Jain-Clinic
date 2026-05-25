import { fail, ok } from "@/lib/http";
import { ClinicSettings } from "@/models/ClinicSettings";
import { settingsSchema } from "@/server/validators/admin";
import { requireAdmin } from "@/server/services/authService";
import { getClinicSettings } from "@/server/services/clinicService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return fail(new Error("Unauthorized."), 401);
  }

  try {
    const settings = await getClinicSettings();
    return ok({ settings });
  } catch (error) {
    return fail(error, 500);
  }
}

export async function PUT(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return fail(new Error("Unauthorized."), 401);
  }

  try {
    const input = settingsSchema.parse(await request.json());
    const settings = await ClinicSettings.findOneAndUpdate(
      { key: "default" },
      { $set: input },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    return ok({ settings });
  } catch (error) {
    return fail(error, 400);
  }
}
