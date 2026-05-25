"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { faqs } from "@/lib/site";
import { cn } from "@/lib/cn";

export function FAQSection() {
  const [open, setOpen] = useState(0);

  return (
    <div className="mx-auto max-w-3xl divide-y divide-clinic-line rounded-[2rem] border border-clinic-line bg-white shadow-sm">
      {faqs.map((faq, index) => (
        <div key={faq.question}>
          <button
            type="button"
            className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-7"
            onClick={() => setOpen((value) => (value === index ? -1 : index))}
          >
            <span className="font-semibold text-clinic-ink">{faq.question}</span>
            <ChevronDown
              className={cn("shrink-0 text-clinic-teal transition", open === index && "rotate-180")}
              size={20}
            />
          </button>
          {open === index ? (
            <p className="px-5 pb-5 text-sm leading-6 text-clinic-slate sm:px-7">{faq.answer}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}
