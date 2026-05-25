import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { connectDb } from "@/lib/db";
import { ADMIN_COOKIE, signAdminToken, verifyAdminToken } from "@/lib/auth";
import { Admin } from "@/models/Admin";

export async function loginAdmin(email: string, password: string) {
  await connectDb();
  const admin = await Admin.findOne({ email: email.toLowerCase(), active: true });
  if (!admin) {
    throw new Error("Invalid admin credentials.");
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    throw new Error("Invalid admin credentials.");
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = await signAdminToken({
    adminId: admin._id.toString(),
    email: admin.email,
    role: admin.role
  });

  return {
    token,
    admin: {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role
    }
  };
}

export async function requireAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  const payload = await verifyAdminToken(token);

  if (!payload) {
    return null;
  }

  await connectDb();
  const admin = await Admin.findOne({ _id: payload.adminId, active: true }).lean();
  if (!admin) {
    return null;
  }

  return {
    id: admin._id.toString(),
    name: admin.name,
    email: admin.email,
    role: admin.role
  };
}
