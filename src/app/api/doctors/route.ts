import { fail, ok } from "@/lib/http";
import { getActiveDoctors } from "@/server/services/clinicService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const doctors = await getActiveDoctors();
    return ok({
      doctors: doctors.map((doctor) => ({
        id: doctor._id.toString(),
        name: doctor.name,
        specialty: doctor.specialty,
        bio: doctor.bio,
        avatarUrl: doctor.avatarUrl
      }))
    });
  } catch (error) {
    return fail(error, 500);
  }
}
