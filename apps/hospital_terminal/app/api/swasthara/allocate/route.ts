import crypto from "crypto";
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import PatientModel from "@/model/Patient";
import AppointmentModel from "@/model/Appointment";
import BedModel from "@/model/Bed";
import { hasValidServiceBearerToken } from "@/lib/service-auth";

const API_SECRET = process.env.SWASTHARA_API_SECRET;

// POST /api/swasthara/allocate
export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!API_SECRET) {
      return NextResponse.json({ success: false, message: "Server misconfiguration: missing SWASTHARA_API_SECRET" }, { status: 500 });
    }

    if (!hasValidServiceBearerToken(authHeader, API_SECRET)) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();
    const { 
      facilityId, action, triage_level, notes,
      patientName, patientPhone, age, gender, condition
    } = body;

    const safeFacilityId = String(facilityId);

    // Generate collision-free patient ID at hospital terminal
    const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
    const generatedPatientId = `PT-${safeFacilityId.slice(-4).toUpperCase()}-${Date.now().toString(36).toUpperCase()}-${suffix}`;

    const patient = await PatientModel.create({
      facilityId,
      patientId: generatedPatientId,
      name: patientName || "Unknown Patient",
      phone: patientPhone || "Not Provided",
      age: age || 30,
      gender: gender || "other",
      priority: triage_level || 4,
      condition: condition || "General Triage",
      assigned: false,
      notes: notes ? "Added via Swasthara AI Triage\n" + notes : "Added via Swasthara AI Triage"
    });

    if (action === "allocate_bed") {
      // Atomically claim an available bed for the facility to prevent race conditions
      const nextBedStatus = triage_level === 1 ? "reserved" : "occupied";
      const availableBed = await BedModel.findOneAndUpdate(
        { facilityId: safeFacilityId, status: "available" },
        { $set: { status: nextBedStatus, patientId: patient.patientId } },
        { new: true }
      );
      if (!availableBed) {
         return NextResponse.json({ success: false, message: "No beds available" }, { status: 400 });
      }

      patient.assigned = true;
      patient.bedId = availableBed._id;
      patient.assignedAt = new Date();
      if (notes) patient.notes = (patient.notes || "") + "\n" + notes;
      await patient.save();

      return NextResponse.json({ success: true, message: `Bed ${availableBed.bedNumber} allocated.`, bedNumber: availableBed.bedNumber, patientId: patient.patientId, mongoId: patient._id });

    } else {
      // Create an appointment (using a dummy doctor for now since it's an automated booking)
      // For production, we would assign an actual doctor ID based on specialization.
      const appointment = await AppointmentModel.create({
        facilityId,
        patientId: patient._id,
        patientName: patient.name,
        patientPhone: patient.phone,
        doctorId: patient._id, // Place holder if doctor isn't assigned yet
        doctorName: "Pending Assignment",
        dateTime: new Date(Date.now() + 1000 * 60 * 60 * 2), // Scheduled 2 hours from now
        duration: 30,
        status: "scheduled",
        priority: triage_level,
        type: triage_level <= 2 ? "emergency" : "consultation",
        reason: patient.condition,
        notes: notes || "AI Scheduled Appointment",
      });

      return NextResponse.json({ success: true, message: `Appointment scheduled.`, appointmentId: appointment._id, patientId: patient.patientId, mongoId: patient._id });
    }
  } catch (error: any) {
    console.error("Allocation Error:", error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
