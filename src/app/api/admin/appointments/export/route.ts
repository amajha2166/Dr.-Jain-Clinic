import { NextResponse } from "next/server";
import PDFDocument from "pdfkit";
import { fail } from "@/lib/http";
import { requireAdmin } from "@/server/services/authService";
import { listAppointments } from "@/server/services/appointmentService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function csvCell(value: unknown) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

async function pdfBuffer(appointments: Awaited<ReturnType<typeof listAppointments>>, date: string) {
  const doc = new PDFDocument({ margin: 48, size: "A4" });
  const chunks: Buffer[] = [];

  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  const done = new Promise<Buffer>((resolve) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
  });

  doc.fontSize(20).text("Dr Jain's Skin Care Clinic", { align: "left" });
  doc.moveDown(0.4);
  doc.fontSize(12).fillColor("#587076").text(`Appointments export - ${date || "all dates"}`);
  doc.moveDown();

  appointments.forEach((appointment, index) => {
    doc
      .fillColor("#10242A")
      .fontSize(11)
      .text(
        `${index + 1}. #${appointment.appointmentId} | ${appointment.patient.name} | ${appointment.displayDate} | ${appointment.displaySlot} | ${appointment.status}`
      );
    doc.fillColor("#587076").fontSize(9).text(`Phone: ${appointment.patient.phone}`);
    doc.moveDown(0.55);
  });

  doc.end();
  return done;
}

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return fail(new Error("Unauthorized."), 401);
  }

  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date") || undefined;
    const format = searchParams.get("format") || "csv";
    const appointments = await listAppointments({ date });

    if (format === "pdf") {
      const buffer = await pdfBuffer(appointments, date || "all");
      const body = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
      return new NextResponse(body, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="appointments-${date || "all"}.pdf"`
        }
      });
    }

    const rows = [
      [
        "Appointment ID",
        "Token",
        "Queue",
        "Patient",
        "Phone",
        "Concern",
        "Doctor",
        "Date",
        "Time Slot",
        "Status"
      ],
      ...appointments.map((appointment) => [
        appointment.appointmentId,
        appointment.tokenNumber,
        appointment.queuePosition,
        appointment.patient.name,
        appointment.patient.phone,
        appointment.patient.concern,
        appointment.doctorName,
        appointment.displayDate,
        appointment.displaySlot,
        appointment.status
      ])
    ];

    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="appointments-${date || "all"}.csv"`
      }
    });
  } catch (error) {
    return fail(error, 400);
  }
}
