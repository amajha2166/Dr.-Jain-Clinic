import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  ctaHref?: string;
  ctaLabel?: string;
};

export function PageHero({ eyebrow, title, description, image, ctaHref, ctaLabel }: PageHeroProps) {
  return (
    <section className="relative min-h-[54vh] overflow-hidden">
      <Image
        src={image}
        alt=""
        fill
        sizes="100vw"
        priority
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-white via-white/86 to-white/32" />
      <div className="relative section-shell flex min-h-[54vh] items-center py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-clinic-teal">
            {eyebrow}
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-normal text-clinic-ink sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-clinic-slate sm:text-lg">
            {description}
          </p>
          {ctaHref && ctaLabel ? (
            <Link
              href={ctaHref}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-clinic-ink px-6 py-3 text-sm font-semibold text-white shadow-premium transition hover:-translate-y-0.5 hover:bg-clinic-teal"
            >
              {ctaLabel}
              <ArrowRight size={18} />
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
