import { ok } from "@/lib/http";

export const runtime = "nodejs";

export async function GET() {
  return ok({ status: "ok", service: "dr-jains-clinic", time: new Date().toISOString() });
}
