import { MessageCircle } from "lucide-react";
import { clinic } from "@/lib/site";

export function WhatsAppButton() {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || clinic.whatsapp;
  const message = encodeURIComponent("Hello, I would like to book an appointment.");

  return (
    <a
      href={`https://wa.me/${number}?text=${message}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-clinic-teal text-white shadow-premium transition hover:-translate-y-1 hover:bg-clinic-ink"
    >
      <MessageCircle size={24} />
    </a>
  );
}
