"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CalendarCheck, Clock3, ShieldCheck } from "lucide-react";
import { clinic } from "@/lib/site";

export function HomeHero() {
  return (
    <section className="relative overflow-hidden bg-teal-radial">
      <div className="section-shell grid min-h-[calc(100vh-5rem)] items-center gap-12 py-16 lg:grid-cols-[1.02fr_0.98fr]">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-clinic-teal">
            Premium dermatology and aesthetics
          </p>
          <h1 className="mt-5 max-w-4xl text-4xl font-semibold tracking-normal text-clinic-ink sm:text-6xl lg:text-7xl">
            {clinic.name}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-clinic-slate sm:text-lg">
            Doctor-led skin, hair and laser care with a futuristic booking system, live queue
            visibility and instant WhatsApp confirmations.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/booking"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-clinic-teal px-7 py-4 text-sm font-semibold text-white shadow-premium transition hover:-translate-y-1 hover:bg-clinic-ink"
            >
              Book Appointment
              <ArrowRight size={18} />
            </Link>
            <Link
              href="/track"
              className="inline-flex items-center justify-center rounded-full border border-clinic-line bg-white/80 px-7 py-4 text-sm font-semibold text-clinic-ink backdrop-blur transition hover:-translate-y-1 hover:border-clinic-teal"
            >
              Track Appointment
            </Link>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {[
              { icon: CalendarCheck, label: "Auto slot booking" },
              { icon: Clock3, label: "Live queue sync" },
              { icon: ShieldCheck, label: "Secure admin controls" }
            ].map((item) => (
              <div key={item.label} className="rounded-3xl border border-white/70 bg-white/68 p-4 shadow-sm backdrop-blur">
                <item.icon className="text-clinic-teal" size={22} />
                <p className="mt-3 text-sm font-medium text-clinic-ink">{item.label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          className="relative"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-glass">
            <Image
              src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1400&q=80"
              alt="Modern dermatology consultation room"
              fill
              priority
              sizes="(min-width: 1024px) 48vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-clinic-ink/35 via-transparent to-transparent" />
          </div>
          <div className="glass-panel absolute -bottom-6 left-4 right-4 rounded-[1.5rem] p-5 sm:left-auto sm:right-8 sm:w-80">
            <p className="text-sm font-semibold text-clinic-ink">Today's care flow</p>
            <div className="mt-4 space-y-3">
              {["Consultation", "Procedure planning", "Follow-up reminder"].map((step, index) => (
                <div key={step} className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-clinic-mint text-xs font-bold text-clinic-teal">
                    {index + 1}
                  </span>
                  <span className="text-sm text-clinic-slate">{step}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
