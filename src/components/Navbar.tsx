"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { clinic, navItems } from "@/lib/site";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/60 bg-white/78 backdrop-blur-2xl">
      <div className="section-shell flex h-20 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-clinic-teal text-lg font-semibold text-white shadow-premium">
            DJ
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold tracking-[0.18em] text-clinic-teal">
              SKIN CARE
            </span>
            <span className="block truncate text-base font-semibold text-clinic-ink">
              {clinic.shortName}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium text-clinic-slate transition hover:bg-clinic-mint hover:text-clinic-ink",
                pathname === item.href && "bg-clinic-ink text-white hover:bg-clinic-ink hover:text-white"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/booking"
            className="rounded-full bg-clinic-teal px-5 py-3 text-sm font-semibold text-white shadow-premium transition hover:-translate-y-0.5 hover:bg-clinic-ink"
          >
            Book Appointment
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle navigation"
          className="grid h-11 w-11 place-items-center rounded-full border border-clinic-line bg-white text-clinic-ink lg:hidden"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-clinic-line bg-white lg:hidden">
          <nav className="section-shell grid gap-2 py-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-2xl px-4 py-3 text-sm font-medium text-clinic-slate transition",
                  pathname === item.href ? "bg-clinic-ink text-white" : "bg-clinic-cloud"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
