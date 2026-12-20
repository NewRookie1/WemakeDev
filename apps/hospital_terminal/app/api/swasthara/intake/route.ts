import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import PatientModel from "@/model/Patient";
import { hasValidServiceBearerToken } from "@/lib/service-auth";

const API_SECRET = process.env.SWASTHARA_API_SECRET;

// POST /api/swasthara/intake
// Receives Triage patient details from Swasthara AI and stores them in MongoDB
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
    
    // Minimal required fields to create a patient in Next.js model
    const { 
      facilityId, 
      name, 
      phone, 
      age, 
      gender, 
      priority, 
      condition, 
      notes 
    } = body;

    if (!facilityId || !name || !phone) {
      return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
    }

    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 6);
    const patientId = `P-${timestamp}${random}`.toUpperCase();

    const newPatient = await PatientModel.create({
      facilityId,
      patientId,
      name,
      phone,
      age: age || 30,
      gender: gender || "other",
      priority: priority || 4, // 1 to 4 scale
      condition: condition || "General Analysis",
      assigned: false,
      notes: notes || "Added via Swasthara AI Triage",
    });

    // ─── AUTOMATED WORKFLOW ──────────────────────────────────────────────────
    const triage = priority || 4;
    let allocationInfo = null;

    if (triage <= 3) {
      // Auto-Allocate Bed for Emergency/ICU
      const BedModel = (await import("@/model/Bed")).default;
      const NotificationModel = (await import("@/model/Notification")).default;
      const UserModel = (await import("@/model/User")).default;

      // Find available bed in priority wards
      const availableBed = await BedModel.findOne({ 
        status: "available",
        facilityId: facilityId 
      }).sort({ ward: 1 }); // Simplistic: prefer Emergency over General if sorted alphabetically

      if (availableBed) {
        availableBed.status = "reserved";
        availableBed.patientId = newPatient.patientId;
        await availableBed.save();
        
        newPatient.assigned = false; // Keep as false to require staff confirmation
        newPatient.bedId = availableBed._id;
        newPatient.notes = (newPatient.notes || "") + "\n[AUTOMATED] Reserved Bed " + availableBed.bedNumber + ". Awaiting staff confirmation.";
        await newPatient.save();
        allocationInfo = { bedNumber: availableBed.bedNumber, ward: availableBed.ward, status: "reserved" };

        // Notify Doctors of the facility
        const doctors = await UserModel.find({ facilityId, role: "doctor" });
        for (const doc of doctors) {
          await NotificationModel.create({
            userId: doc._id,
            type: "bed_allocation",
            title: "CRITICAL: Automated Reservation (Review Req.)",
            message: `Patient ${name} (L${triage}) automated reservation for Bed ${availableBed.bedNumber}. Please review and confirm.`,
            priority: triage === 1 ? "urgent" : "high",
            data: { patientId: newPatient.patientId, bedId: availableBed._id }
          });
        }
      }
    } else {
      // Auto-Schedule for L4-L5
      const AppointmentModel = (await import("@/model/Appointment")).default;
      const NotificationModel = (await import("@/model/Notification")).default;
      const UserModel = (await import("@/model/User")).default;

      // Find an available doctor at this facility
      const doctor = await UserModel.findOne({ facilityId, role: "doctor" });

      // Create appointment for today + 1 hour
      const aptTime = new Date();
      aptTime.setHours(aptTime.getHours() + 1);

      await AppointmentModel.create({
        facilityId,
        patientId: newPatient._id,
        patientName: name,
        patientPhone: phone || "",
        doctorId: doctor?._id || newPatient._id,
        doctorName: doctor?.name || "Pending Assignment",
        dateTime: aptTime,
        type: "consultation",
        status: "scheduled",
        priority: triage,
        reason: condition || "Triage follow-up"
      });

      // Notify Receptionists and Doctors
      const staff = await UserModel.find({ facilityId, role: { $in: ["doctor", "receptionist"] } });
      for (const s of staff) {
        await NotificationModel.create({
          userId: s._id,
          type: "appointment",
          title: "New Appointment Scheduled",
          message: `Routine triage for ${name} scheduled at ${aptTime.toLocaleTimeString()}.`,
          priority: "low",
          data: { patientId: newPatient.patientId }
        });
      }
    }
    // ─────────────────────────────────────────────────────────────────────────

    return NextResponse.json({ 
      success: true, 
      patientId: newPatient.patientId, 
      _id: newPatient._id,
      allocation: allocationInfo 
    });
  } catch (error: any) {
    console.error("Patient Intake Error:", error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
