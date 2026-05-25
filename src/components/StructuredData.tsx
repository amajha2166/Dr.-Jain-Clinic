import { clinic } from "@/lib/site";

export function StructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    name: clinic.name,
    medicalSpecialty: "Dermatology",
    address: clinic.address,
    telephone: clinic.phone,
    email: clinic.email,
    openingHours: "Mo-Sa 10:00-19:00",
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
