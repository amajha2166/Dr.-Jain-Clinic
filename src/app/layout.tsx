import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { CustomCursor } from "@/components/CustomCursor";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { StructuredData } from "@/components/StructuredData";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { clinic } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: `${clinic.name} | Premium Dermatology Clinic`,
    template: `%s | ${clinic.shortName}`
  },
  description:
    "Premium dermatology and aesthetic skin care clinic with online appointment booking, live queue tracking and WhatsApp confirmations.",
  keywords: [
    "skin care clinic",
    "dermatologist",
    "laser dermatology",
    "acne treatment",
    "hair fall treatment",
    "Dr Jain Skin Care Clinic"
  ],
  openGraph: {
    title: clinic.name,
    description:
      "Modern dermatology clinic with automated appointment booking and patient queue tracking.",
    type: "website",
    locale: "en_IN"
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <StructuredData />
        <CustomCursor />
        <Navbar />
        <main>{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
