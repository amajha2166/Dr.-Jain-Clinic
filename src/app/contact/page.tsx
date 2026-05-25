import type { Metadata } from "next";
import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { MotionSection } from "@/components/MotionSection";
import { PageHero } from "@/components/PageHero";
import { clinic } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Dr Jain's Skin Care Clinic for appointments and clinic directions."
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Reach the clinic or book your visit online."
        description="Use the appointment system for the fastest confirmation, or contact the clinic for assistance."
        image="https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=1600&q=80"
        ctaHref="/booking"
        ctaLabel="Book Appointment"
      />

      <MotionSection>
        <div className="section-shell grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[2rem] bg-clinic-ink p-7 text-white shadow-glass">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-clinic-mint">
              Clinic details
            </p>
            <div className="mt-7 grid gap-5">
              {[
                { icon: MapPin, label: clinic.address },
                { icon: Phone, label: clinic.phone },
                { icon: Mail, label: clinic.email },
                { icon: Clock3, label: clinic.hours }
              ].map((item) => (
                <div key={item.label} className="flex gap-4 rounded-3xl bg-white/8 p-4">
                  <item.icon className="shrink-0 text-clinic-mint" size={22} />
                  <span className="text-sm leading-6 text-white/82">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-[2rem] border border-clinic-line bg-white shadow-sm">
            <iframe
              title="Clinic map"
              src="https://www.google.com/maps?q=Dr%20Jain%27s%20Skin%20Care%20Clinic&output=embed"
              className="h-[440px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </MotionSection>
    </>
  );
}
