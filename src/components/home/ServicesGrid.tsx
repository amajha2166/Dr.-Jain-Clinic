"use client";

import { Activity, BadgeCheck, ShieldCheck, Sparkles, SunMedium, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { services } from "@/lib/site";

const icons = {
  Activity,
  BadgeCheck,
  ShieldCheck,
  Sparkles,
  SunMedium,
  Zap
};

export function ServicesGrid() {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {services.map((service, index) => {
        const Icon = icons[service.icon as keyof typeof icons] || Sparkles;
        return (
          <motion.article
            key={service.title}
            className="group rounded-3xl border border-clinic-line bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-premium"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.05 }}
          >
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-clinic-mint text-clinic-teal transition group-hover:bg-clinic-teal group-hover:text-white">
              <Icon size={23} />
            </div>
            <h3 className="mt-5 text-lg font-semibold text-clinic-ink">{service.title}</h3>
            <p className="mt-3 text-sm leading-6 text-clinic-slate">{service.description}</p>
          </motion.article>
        );
      })}
    </div>
  );
}
