import type { Metadata } from "next";
import Image from "next/image";
import { Award, HeartPulse, Microscope, ShieldCheck } from "lucide-react";
import { MotionSection } from "@/components/MotionSection";
import { PageHero } from "@/components/PageHero";
import { clinic } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Doctor",
  description: "Meet the dermatologist behind Dr Jain's Skin Care Clinic."
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About doctor"
        title="Clinical judgment with a refined aesthetic eye."
        description={`${clinic.doctor} leads a dermatology experience focused on evidence, comfort and long-term patient trust.`}
        image="https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=1600&q=80"
        ctaHref="/booking"
        ctaLabel="Book Consultation"
      />

      <MotionSection>
        <div className="section-shell grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-glass">
            <Image
              src="https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=1200&q=80"
              alt="Dermatologist in a modern clinic"
              fill
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-clinic-teal">
              Care philosophy
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-clinic-ink sm:text-5xl">
              Measured treatment plans, clear expectations and thoughtful follow-up.
            </h2>
            <p className="mt-6 text-base leading-8 text-clinic-slate">
              The clinic approach is intentionally structured. Patients receive diagnosis-first
              guidance, procedure suitability checks, medication clarity and follow-up reminders.
              The result is a premium experience that still feels practical and grounded.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Microscope, label: "Diagnosis-first dermatology" },
                { icon: HeartPulse, label: "Personal treatment journeys" },
                { icon: Award, label: "Aesthetic restraint and precision" },
                { icon: ShieldCheck, label: "Secure patient workflows" }
              ].map((item) => (
                <div key={item.label} className="rounded-3xl border border-clinic-line bg-white p-5 shadow-sm">
                  <item.icon className="text-clinic-teal" size={24} />
                  <p className="mt-4 text-sm font-semibold text-clinic-ink">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </MotionSection>
    </>
  );
}
