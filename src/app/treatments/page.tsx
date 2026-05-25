import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MotionSection } from "@/components/MotionSection";
import { PageHero } from "@/components/PageHero";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { services } from "@/lib/site";

export const metadata: Metadata = {
  title: "Treatments and Services",
  description: "Dermatology, laser, aesthetic and hair care treatments at Dr Jain's Skin Care Clinic."
};

export default function TreatmentsPage() {
  return (
    <>
      <PageHero
        eyebrow="Treatments"
        title="Dermatology programs built for visible, responsible progress."
        description="Explore medical skin care, laser procedures, hair treatment, acne care and aesthetic consultation pathways."
        image="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1600&q=80"
        ctaHref="/booking"
        ctaLabel="Book Appointment"
      />

      <MotionSection>
        <div className="section-shell">
          <ServicesGrid />
        </div>
      </MotionSection>

      <MotionSection className="bg-clinic-cloud">
        <div className="section-shell grid gap-5 md:grid-cols-2">
          {services.map((service) => (
            <article key={service.title} className="rounded-3xl bg-white p-7 shadow-sm">
              <h2 className="text-2xl font-semibold text-clinic-ink">{service.title}</h2>
              <p className="mt-4 text-sm leading-7 text-clinic-slate">{service.description}</p>
              <Link
                href={`/booking?service=${encodeURIComponent(service.title)}`}
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-clinic-teal"
              >
                Book this service
                <ArrowRight size={17} />
              </Link>
            </article>
          ))}
        </div>
      </MotionSection>
    </>
  );
}
