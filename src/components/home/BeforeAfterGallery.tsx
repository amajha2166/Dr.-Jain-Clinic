"use client";

import { motion } from "framer-motion";
import { gallery } from "@/lib/site";

export function BeforeAfterGallery() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {gallery.map((item, index) => (
        <motion.article
          key={item.label}
          className="overflow-hidden rounded-3xl border border-clinic-line bg-white shadow-sm"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: index * 0.06 }}
        >
          <div className="grid grid-cols-2">
            <div className="bg-clinic-cloud p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-clinic-slate">
                Before
              </p>
              <div className="mt-6 h-24 rounded-3xl bg-[linear-gradient(135deg,#eef5f4,#cfe9e5)]" />
              <p className="mt-4 text-sm text-clinic-slate">{item.before}</p>
            </div>
            <div className="bg-clinic-mint/60 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-clinic-teal">
                After
              </p>
              <div className="mt-6 h-24 rounded-3xl bg-[linear-gradient(135deg,#ffffff,#7fd7cd)]" />
              <p className="mt-4 text-sm text-clinic-slate">{item.after}</p>
            </div>
          </div>
          <div className="p-5">
            <h3 className="font-semibold text-clinic-ink">{item.label}</h3>
          </div>
        </motion.article>
      ))}
    </div>
  );
}
