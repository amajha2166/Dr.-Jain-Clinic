import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck, Smartphone, TimerReset } from "lucide-react";
import { BeforeAfterGallery } from "@/components/home/BeforeAfterGallery";
import { FAQSection } from "@/components/home/FAQSection";
import { HomeHero } from "@/components/home/HomeHero";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { TestimonialsSlider } from "@/components/home/TestimonialsSlider";
import { MotionSection } from "@/components/MotionSection";
import { clinic } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <HomeHero />

      <MotionSection>
        <div className="section-shell grid items-center gap-10 lg:grid-cols-[0.88fr_1.12fr]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-glass">
            <Image
              src="https://images.unsplash.com/photo-1550831107-1553da8c8464?auto=format&fit=crop&w=1200&q=80"
              alt="Doctor consultation at a premium clinic"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-clinic-teal">
              Doctor introduction
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-clinic-ink sm:text-5xl">
              Skin care that feels precise, personal and quietly premium.
            </h2>
            <p className="mt-5 text-base leading-8 text-clinic-slate">
              Led by {clinic.doctor}, the clinic combines clinical dermatology, aesthetic care and
              structured follow-up. Every appointment is designed to reduce waiting, improve
              clarity and give patients a polished care experience from booking to review.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                "Evidence-led treatment planning",
                "Transparent queue management",
                "WhatsApp reminders and updates",
                "Accessible mobile-first booking"
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-2xl bg-clinic-cloud p-4">
                  <CheckCircle2 className="shrink-0 text-clinic-teal" size={20} />
                  <span className="text-sm font-medium text-clinic-ink">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </MotionSection>

      <MotionSection className="bg-clinic-cloud">
        <div className="section-shell">
          <div className="mb-10 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-clinic-teal">
              Treatments
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-clinic-ink sm:text-5xl">
              Advanced care programs for skin, hair and aesthetics.
            </h2>
          </div>
          <ServicesGrid />
        </div>
      </MotionSection>

      <MotionSection>
        <div className="section-shell grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-clinic-teal">
              Patient stories
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-clinic-ink sm:text-5xl">
              Consultations that feel calm, informed and personal.
            </h2>
            <Link
              href="/testimonials"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-clinic-teal"
            >
              View testimonials
              <ArrowRight size={17} />
            </Link>
          </div>
          <TestimonialsSlider />
        </div>
      </MotionSection>

      <MotionSection className="bg-white">
        <div className="section-shell">
          <div className="mb-10 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-clinic-teal">
              Treatment gallery
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-clinic-ink sm:text-5xl">
              Clear visual progress with realistic expectations.
            </h2>
          </div>
          <BeforeAfterGallery />
        </div>
      </MotionSection>

      <MotionSection className="bg-clinic-cloud">
        <div className="section-shell grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: ShieldCheck, title: "Doctor-led protocols", body: "Clinical decisions stay with qualified care providers." },
            { icon: TimerReset, title: "Low-wait workflow", body: "Slots, tokens and queue position are assigned automatically." },
            { icon: Smartphone, title: "Mobile-first booking", body: "Patients can book, track, cancel or reschedule from any device." },
            { icon: MapPin, title: "Easy arrival", body: "Confirmations include address, maps link and arrival guidance." }
          ].map((item) => (
            <article key={item.title} className="rounded-3xl bg-white p-6 shadow-sm">
              <item.icon className="text-clinic-teal" size={24} />
              <h3 className="mt-5 font-semibold text-clinic-ink">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-clinic-slate">{item.body}</p>
            </article>
          ))}
        </div>
      </MotionSection>

      <MotionSection>
        <div className="section-shell">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-clinic-teal">
              FAQ
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-clinic-ink sm:text-5xl">
              Simple answers before you book.
            </h2>
          </div>
          <FAQSection />
        </div>
      </MotionSection>

      <section className="bg-clinic-ink py-16 text-white">
        <div className="section-shell flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-clinic-mint">
              Ready when you are
            </p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-5xl">Book your next visit.</h2>
          </div>
          <Link
            href="/booking"
            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 text-sm font-semibold text-clinic-ink transition hover:-translate-y-1 hover:bg-clinic-mint"
          >
            Book Appointment
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
