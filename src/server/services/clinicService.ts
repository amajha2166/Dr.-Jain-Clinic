import { connectDb } from "@/lib/db";
import { ClinicSettings } from "@/models/ClinicSettings";
import { Doctor } from "@/models/Doctor";

export async function ensureClinicState() {
  await connectDb();

  const settings = await ClinicSettings.findOneAndUpdate(
    { key: "default" },
    {
      $setOnInsert: {
        key: "default",
        clinicAddress:
          process.env.CLINIC_ADDRESS || "Dr Jain's Skin Care Clinic, Main Road, New Delhi, India",
        mapsLink:
          process.env.CLINIC_MAPS_LINK ||
          "https://maps.google.com/?q=Dr%20Jain%27s%20Skin%20Care%20Clinic",
        whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919999999999"
      }
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  let doctor = await Doctor.findOne({ active: true }).sort({ createdAt: 1 });
  if (!doctor) {
    doctor = await Doctor.create({
      name: "Dr. A. Jain",
      slug: "dr-a-jain",
      specialty: "Clinical Dermatology, Aesthetics and Hair Restoration",
      bio: "Doctor-led dermatology, laser and aesthetic skin care."
    });
  }

  return { settings, doctor };
}

export async function getClinicSettings() {
  const { settings } = await ensureClinicState();
  return settings;
}

export async function getActiveDoctors() {
  await ensureClinicState();
  return Doctor.find({ active: true }).sort({ createdAt: 1 }).lean();
}
