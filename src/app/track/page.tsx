import type { Metadata } from "next";
import { TrackingLookup } from "@/components/booking/TrackingLookup";
import { MotionSection } from "@/components/MotionSection";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Track Appointment",
  description: "Track, reschedule or cancel appointments at Dr Jain's Skin Care Clinic."
};

export default function TrackPage() {
  return (
    <>
      <PageHero
        eyebrow="Patient tracking"
        title="Track your appointment and queue details."
        description="Search with your phone number and appointment ID to view status, token, time slot and reschedule options."
        image="https://images.unsplash.com/photo-1576671081837-49000212a370?auto=format&fit=crop&w=1600&q=80"
      />
      <MotionSection>
        <div className="section-shell">
          <TrackingLookup />
        </div>
      </MotionSection>
    </>
  );
}
