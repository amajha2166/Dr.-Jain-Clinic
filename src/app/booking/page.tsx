import type { Metadata } from "next";
import { AppointmentForm } from "@/components/booking/AppointmentForm";
import { PageHero } from "@/components/PageHero";
import { MotionSection } from "@/components/MotionSection";

export const metadata: Metadata = {
  title: "Appointment Booking",
  description: "Book an appointment at Dr Jain's Skin Care Clinic with automatic slot and queue assignment."
};

export default async function BookingPage({
  searchParams
}: {
  searchParams?: Promise<{ service?: string }> | { service?: string };
}) {
  const params = searchParams ? await searchParams : {};

  return (
    <>
      <PageHero
        eyebrow="Appointment booking"
        title="Book in minutes. Receive your slot instantly."
        description="Share patient details and preferred date. The backend assigns appointment number, token, time slot and queue position automatically."
        image="https://images.unsplash.com/photo-1666214280557-f1b5022eb634?auto=format&fit=crop&w=1600&q=80"
      />
      <MotionSection>
        <div className="section-shell grid gap-8 lg:grid-cols-[0.72fr_1.28fr]">
          <div className="rounded-[2rem] bg-clinic-ink p-7 text-white shadow-glass">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-clinic-mint">
              Live booking flow
            </p>
            <div className="mt-8 grid gap-5">
              {[
                "Patient details are validated.",
                "Available slots are checked against live database locks.",
                "The earliest open slot is reserved atomically.",
                "WhatsApp confirmation is sent with clinic address and map."
              ].map((item, index) => (
                <div key={item} className="flex gap-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-sm font-semibold">
                    {index + 1}
                  </span>
                  <p className="text-sm leading-6 text-white/82">{item}</p>
                </div>
              ))}
            </div>
          </div>
          <AppointmentForm initialConcern={params.service ? `Interested in ${params.service}` : ""} />
        </div>
      </MotionSection>
    </>
  );
}
