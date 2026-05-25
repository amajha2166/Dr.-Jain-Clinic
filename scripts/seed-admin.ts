import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDb } from "../src/lib/db";
import { Admin } from "../src/models/Admin";
import { ClinicSettings } from "../src/models/ClinicSettings";
import { Doctor } from "../src/models/Doctor";

async function main() {
  await connectDb();

  const email = process.env.ADMIN_EMAIL || "admin@drjainsclinic.com";
  const password = process.env.ADMIN_PASSWORD || "ChangeMeNow123!";
  const passwordHash = await bcrypt.hash(password, 12);

  await Admin.findOneAndUpdate(
    { email },
    {
      $set: {
        name: process.env.ADMIN_NAME || "Clinic Admin",
        email,
        passwordHash,
        role: "super_admin",
        active: true
      }
    },
    { upsert: true, new: true }
  );

  await ClinicSettings.findOneAndUpdate(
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

  await Doctor.findOneAndUpdate(
    { slug: "dr-a-jain" },
    {
      $set: {
        name: "Dr. A. Jain",
        slug: "dr-a-jain",
        specialty: "Clinical Dermatology, Aesthetics and Hair Restoration",
        bio: "Doctor-led dermatology, laser and aesthetic skin care.",
        active: true
      }
    },
    { upsert: true, new: true }
  );

  console.log(`Admin seeded: ${email}`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
