import Link from "next/link";
import { CalendarDays, Mail, MapPin, Phone } from "lucide-react";
import { clinic, navItems } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t border-clinic-line bg-white">
      <div className="section-shell grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-clinic-teal text-lg font-semibold text-white">
              DJ
            </span>
            <div>
              <p className="font-semibold text-clinic-ink">{clinic.name}</p>
              <p className="text-sm text-clinic-slate">{clinic.specialty}</p>
            </div>
          </div>
          <p className="mt-5 max-w-md text-sm leading-6 text-clinic-slate">
            Premium dermatology care with structured consultations, transparent scheduling and
            patient-first follow-up.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-clinic-teal">
            Clinic
          </p>
          <div className="mt-4 grid gap-3 text-sm text-clinic-slate">
            <span className="flex gap-3">
              <MapPin size={18} className="shrink-0 text-clinic-teal" />
              {clinic.address}
            </span>
            <span className="flex gap-3">
              <Phone size={18} className="shrink-0 text-clinic-teal" />
              {clinic.phone}
            </span>
            <span className="flex gap-3">
              <Mail size={18} className="shrink-0 text-clinic-teal" />
              {clinic.email}
            </span>
            <span className="flex gap-3">
              <CalendarDays size={18} className="shrink-0 text-clinic-teal" />
              {clinic.hours}
            </span>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-clinic-teal">
            Explore
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="text-clinic-slate hover:text-clinic-teal">
                {item.label}
              </Link>
            ))}
            <Link href="/admin" className="text-clinic-slate hover:text-clinic-teal">
              Admin
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-clinic-line py-5 text-center text-xs text-clinic-slate">
        © {new Date().getFullYear()} {clinic.name}. All rights reserved.
      </div>
    </footer>
  );
}
