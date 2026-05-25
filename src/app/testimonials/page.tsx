import type { Metadata } from "next";
import { Star } from "lucide-react";
import { MotionSection } from "@/components/MotionSection";
import { PageHero } from "@/components/PageHero";
import { testimonials } from "@/lib/site";

export const metadata: Metadata = {
  title: "Testimonials",
  description: "Patient experiences at Dr Jain's Skin Care Clinic."
};

export default function TestimonialsPage() {
  return (
    <>
      <PageHero
        eyebrow="Testimonials"
        title="Patient journeys with clarity and care."
        description="A calm clinic experience with structured consultations, thoughtful follow-up and visible progress."
        image="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1600&q=80"
      />
      <MotionSection>
        <div className="section-shell grid gap-5 md:grid-cols-3">
          {testimonials.map((item) => (
            <article key={item.name} className="rounded-3xl border border-clinic-line bg-white p-6 shadow-sm">
              <div className="flex gap-1 text-clinic-teal">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} size={18} fill="currentColor" />
                ))}
              </div>
              <p className="mt-6 text-base leading-7 text-clinic-ink">"{item.quote}"</p>
              <div className="mt-7 border-t border-clinic-line pt-5">
                <p className="font-semibold text-clinic-ink">{item.name}</p>
                <p className="text-sm text-clinic-slate">{item.concern}</p>
              </div>
            </article>
          ))}
        </div>
      </MotionSection>
    </>
  );
}
