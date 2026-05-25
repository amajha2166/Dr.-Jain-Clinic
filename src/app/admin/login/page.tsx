import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: {
    index: false,
    follow: false
  }
};

export default function AdminLoginPage() {
  return (
    <section className="bg-teal-radial py-20">
      <div className="section-shell">
        <AdminLoginForm />
      </div>
    </section>
  );
}
