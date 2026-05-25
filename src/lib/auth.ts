import { jwtVerify, SignJWT } from "jose";

export const ADMIN_COOKIE = "clinic_admin_token";

export type AdminTokenPayload = {
  adminId: string;
  email: string;
  role: "super_admin" | "manager";
};

function secretKey() {
  const secret = process.env.JWT_SECRET || "development-only-change-this-secret";
  return new TextEncoder().encode(secret);
}

export async function signAdminToken(payload: AdminTokenPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secretKey());
}

export async function verifyAdminToken(token?: string) {
  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload as AdminTokenPayload & { exp: number; iat: number };
  } catch {
    return null;
  }
}
