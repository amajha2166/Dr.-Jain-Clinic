import { NextResponse } from "next/server";
import { ADMIN_COOKIE } from "@/lib/auth";
import { fail } from "@/lib/http";
import { loginSchema } from "@/server/validators/admin";
import { loginAdmin } from "@/server/services/authService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const input = loginSchema.parse(await request.json());
    const { token, admin } = await loginAdmin(input.email, input.password);
    const response = NextResponse.json({ admin });
    response.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 8,
      path: "/"
    });
    return response;
  } catch (error) {
    return fail(error, 401);
  }
}
