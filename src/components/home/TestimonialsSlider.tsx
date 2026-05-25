"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { useState } from "react";
import { testimonials } from "@/lib/site";

export function TestimonialsSlider() {
  const [index, setIndex] = useState(0);
  const active = testimonials[index];

  return (
    <div className="rounded-[2rem] bg-clinic-ink p-6 text-white shadow-glass sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-clinic-mint">
          <Quote size={22} />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous testimonial"
            className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20"
            onClick={() => setIndex((value) => (value - 1 + testimonials.length) % testimonials.length)}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            aria-label="Next testimonial"
            className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20"
            onClick={() => setIndex((value) => (value + 1) % testimonials.length)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={active.name}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.35 }}
          className="mt-8"
        >
          <p className="text-2xl font-medium leading-9 sm:text-3xl">"{active.quote}"</p>
          <div className="mt-8">
            <p className="font-semibold">{active.name}</p>
            <p className="text-sm text-white/62">{active.concern}</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
