import { dbConnect } from "@/lib/dbConnect"
import mongoose from "mongoose"
import UserModel from "@/model/User"
import PatientModel from "@/model/Patient"
import BedModel from "@/model/Bed"
import WardModel from "@/model/Ward"
import AppointmentModel from "@/model/Appointment"
import CaseFileModel from "@/model/CaseFile"
import TestReportModel from "@/model/TestReport"
import PrescriptionModel from "@/model/Prescription"
import NotificationModel from "@/model/Notification"
import ShiftModel from "@/model/Shift"
import FacilitySettingModel from "@/model/FacilitySetting"
import DoctorModel from "@/model/Doctor"
import CaseFieldAuditModel from "@/model/CaseFieldAudit"
import CaseEventModel from "@/model/CaseEvent"
import { appendCaseEvent } from "@/lib/case-events"

// ─── Realistic Mock Data Seed ────────────────────────────────────────────────
// 4 Hospitals | 28 Staff | 20 Patients | Cases, Prescriptions, Test Reports
// All names, addresses, phone numbers, and medical data are fictional.
// Idempotent: skips when the first sample facility already exists.

const HOSPITALS = [
  {
    facilityId: "HOSP-001",
    name: "Apollo Multi-Speciality Hospital",
    city: "Mumbai",
    district: "Mumbai City",
    state: "Maharashtra",
    address: "Plot No. 1, Defence Colony, Marital Road, Mumbai 400024",
    phone: "022-2436-1234",
    email: "admin@apollomumbai.example.com",
    type: "hospital" as const,
  },
  {
    facilityId: "HOSP-002",
    name: "Fortis Escorts Heart Institute",
    city: "New Delhi",
    district: "South Delhi",
    state: "Delhi",
    address: "Okhla Road, Sukhdev Vihar, New Delhi 110025",
    phone: "011-2682-5678",
    email: "admin@fortisdelhi.example.com",
    type: "hospital" as const,
  },
  {
    facilityId: "HOSP-003",
    name: "Narayana Health City",
    city: "Bengaluru",
    district: "Bengaluru Urban",
    state: "Karnataka",
    address: "258/A Bommasandra Industrial Area, Anekal Taluk, Bengaluru 560099",
    phone: "080-7122-2222",
    email: "admin@narayana.example.com",
    type: "hospital" as const,
  },
  {
    facilityId: "HOSP-004",
    name: "Manipal Hospital",
    city: "Hyderabad",
    district: "Ranga Reddy",
    state: "Telangana",
    address: "SPA Road,_SECUNDERABAD, Hyderabad 500003",
    phone: "040-4949-1234",
    email: "admin@manipalhyd.example.com",
    type: "hospital" as const,
  },
]

// ─── Hospital 1: Apollo Mumbai ──────────────────────────────────────────────
const H1 = HOSPITALS[0].facilityId
const H1_DOCTORS = [
  { name: "Dr. Priya Sharma", mpin: "111001", specialization: "Cardiology", phone: "98201-10001" },
  { name: "Dr. Rajesh Verma", mpin: "111002", specialization: "General Medicine", phone: "98201-10002" },
  { name: "Dr. Anita Desai", mpin: "111003", specialization: "Orthopaedics", phone: "98201-10003" },
  { name: "Dr. Suresh Nair", mpin: "111004", specialization: "Neurology", phone: "98201-10004" },
  { name: "Dr. Kavita Joshi", mpin: "111005", specialization: "Pediatrics", phone: "98201-10005" },
  { name: "Dr. Arjun Mehta", mpin: "111006", specialization: "General Surgery", phone: "98201-10006" },
  { name: "Dr. Neha Gupta", mpin: "111007", specialization: "Dermatology", phone: "98201-10007" },
]

const H1_PATIENTS = [
  { patientId: "H1-P001", name: "Rameshbabu Prasad", phone: "98100-20001", age: 62, gender: "male" as const, bloodType: "B+", priority: 1 as const, condition: "Acute myocardial infarction — chest pain with ST-elevation, diaphoresis, referred from casualty", address: "45 Gandhi Nagar, Dadar, Mumbai 400014", emergencyContact: { name: "Sunita Prasad", phone: "98100-20002", relationship: "Wife" } },
  { patientId: "H1-P002", name: "Farhan Sheikh", phone: "98100-20003", age: 45, gender: "male" as const, bloodType: "O+", priority: 2 as const, condition: "Type 2 Diabetes Mellitus with uncontrolled blood sugar (HbA1c 9.2%), foot ulcer Stage 2", address: "12 Hill Road, Bandra West, Mumbai 400050", emergencyContact: { name: "Nazreen Sheikh", phone: "98100-20004", relationship: "Wife" } },
  { patientId: "H1-P003", name: "Meena Devi Agarwal", phone: "98100-20005", age: 55, gender: "female" as const, bloodType: "A+", priority: 2 as const, condition: "Bilateral knee osteoarthritis Grade 3, awaiting total knee replacement surgery", address: "78 Laxmi Road, Parel, Mumbai 400013", emergencyContact: { name: "Vikram Agarwal", phone: "98100-20006", relationship: "Son" } },
  { patientId: "H1-P004", name: "Aditi Patil", phone: "98100-20007", age: 28, gender: "female" as const, bloodType: "AB+", priority: 3 as const, condition: "Antenatal checkup — 28 weeks gestation, G2P1, previous LSCS, mild anaemia Hb 9.8 g/dL", address: "23 FC Road, Shivaji Nagar, Pune 411005", emergencyContact: { name: "Sachin Patil", phone: "98100-20008", relationship: "Husband" } },
  { patientId: "H1-P005", name: "Imran Khan", phone: "98100-20009", age: 34, gender: "male" as const, bloodType: "O-", priority: 3 as const, condition: "Right inguinal hernia, reducible, scheduled for laparoscopic repair", address: "90 Mohammed Ali Road, Mumbai 400003", emergencyContact: { name: "Ayesha Khan", phone: "98100-20010", relationship: "Sister" } },
]

// ─── Hospital 2: Fortis Delhi ───────────────────────────────────────────────
const H2 = HOSPITALS[1].facilityId
const H2_DOCTORS = [
  { name: "Dr. Vikram Rathore", mpin: "211001", specialization: "Cardiothoracic Surgery", phone: "98111-10001" },
  { name: "Dr. Sangeeta Banerjee", mpin: "211002", specialization: "Internal Medicine", phone: "98111-10002" },
  { name: "Dr. Anil Kapoor", mpin: "211003", specialization: "Pulmonology", phone: "98111-10003" },
  { name: "Dr. Pooja Malhotra", mpin: "211004", specialization: "Obstetrics & Gynaecology", phone: "98111-10004" },
  { name: "Dr. Deepak Saxena", mpin: "211005", specialization: "Urology", phone: "98111-10005" },
  { name: "Dr. Ritu Chauhan", mpin: "211006", specialization: "ENT", phone: "98111-10006" },
]

const H2_PATIENTS = [
  { patientId: "H2-P001", name: "Gopal Krishna Tiwari", phone: "98111-20001", age: 71, gender: "male" as const, bloodType: "A-", priority: 1 as const, condition: "Aortic stenosis — severe, LVEF 35%, admitted for emergency aortic valve replacement", address: "56 Civil Lines, Jaipur 302006", emergencyContact: { name: "Usha Tiwari", phone: "98111-20002", relationship: "Wife" } },
  { patientId: "H2-P002", name: "Lakshmi Iyer", phone: "98111-20003", age: 48, gender: "female" as const, bloodType: "B+", priority: 2 as const, condition: "Community-acquired pneumonia, CURB-65 score 2, SpO2 91% on room air", address: "12 Hauz Khas Village, New Delhi 110016", emergencyContact: { name: "Ravi Iyer", phone: "98111-20004", relationship: "Husband" } },
  { patientId: "H2-P003", name: "Mohammad Irfan", phone: "98111-20005", age: 52, gender: "male" as const, bloodType: "O+", priority: 2 as const, condition: "Benign prostatic hyperplasia with acute urinary retention, post-catheterisation", address: "88 Noida Sector 62, UP 201301", emergencyContact: { name: "Shabana Irfan", phone: "98111-20006", relationship: "Wife" } },
  { patientId: "H2-P004", name: "Sunita Devi", phone: "98111-20007", age: 30, gender: "female" as const, bloodType: "AB-", priority: 3 as const, condition: "Preeclampsia at 34 weeks, BP 160/110, proteinuria 3+, monitoring for HELLP syndrome", address: "34 Janakpuri, New Delhi 110058", emergencyContact: { name: "Rajesh Devi", phone: "98111-20008", relationship: "Father" } },
  { patientId: "H2-P005", name: "Arvind Singh Chauhan", phone: "98111-20009", age: 40, gender: "male" as const, bloodType: "B-", priority: 4 as const, condition: "Chronic tonsillitis,Grade 3 hypertrophic tonsils, scheduled for tonsillectomy", address: "67 Karol Bagh, New Delhi 110005", emergencyContact: { name: "Neelam Chauhan", phone: "98111-20010", relationship: "Wife" } },
]

// ─── Hospital 3: Narayana Health City Bengaluru ─────────────────────────────
const H3 = HOSPITALS[2].facilityId
const H3_DOCTORS = [
  { name: "Dr. Devi Shetty", mpin: "311001", specialization: "Cardiac Surgery", phone: "98450-10001" },
  { name: "Dr. Suma Reddy", mpin: "311002", specialization: "Endocrinology", phone: "98450-10002" },
  { name: "Dr. Manjunath K", mpin: "311003", specialization: "Nephrology", phone: "98450-10003" },
  { name: "Dr. Pallavi S", mpin: "311004", specialization: "Psychiatry", phone: "98450-10004" },
  { name: "Dr. Karthik Rao", mpin: "311005", specialization: "Gastroenterology", phone: "98450-10005" },
  { name: "Dr. Anitha M", mpin: "311006", specialization: "Oncology", phone: "98450-10006" },
  { name: "Dr. Raghavendra Prasad", mpin: "311007", specialization: "Orthopaedics", phone: "98450-10007" },
  { name: "Dr. Shalini Nair", mpin: "311008", specialization: "General Medicine", phone: "98450-10008" },
]

const H3_PATIENTS = [
  { patientId: "H3-P001", name: "Venkatesh Raju", phone: "98450-20001", age: 58, gender: "male" as const, bloodType: "O+", priority: 1 as const, condition: "Triple vessel coronary artery disease, scheduled for CABG, LVEF 40%, recent NSTEMI", address: "12 Indiranagar 100 Feet Road, Bengaluru 560038", emergencyContact: { name: "Padma Raju", phone: "98450-20002", relationship: "Wife" } },
  { patientId: "H3-P002", name: "Fathima Begum", phone: "98450-20003", age: 42, gender: "female" as const, bloodType: "A+", priority: 2 as const, condition: "Diabetic nephropathy Stage 4, eGFR 28 mL/min, planning renal replacement therapy", address: "45 Shivaji Nagar, Bengaluru 560001", emergencyContact: { name: "Abdul Rahim", phone: "98450-20004", relationship: "Husband" } },
  { patientId: "H3-P003", name: "Suresh Babu", phone: "98450-20005", age: 35, gender: "male" as const, bloodType: "B+", priority: 3 as const, condition: "GERD with Barrett oesophagus, upper GI endoscopy done,awaiting biopsy results", address: "78 Koramangala 4th Block, Bengaluru 560034", emergencyContact: { name: "Deepa Babu", phone: "98450-20006", relationship: "Wife" } },
  { patientId: "H3-P004", name: "Prathibha Sharma", phone: "98450-20007", age: 29, gender: "female" as const, bloodType: "AB+", priority: 3 as const, condition: "Major depressive disorder, recurrent episode, PHQ-9 score 18, started on SSRI", address: "90 Jayanagar 3rd Block, Bengaluru 560011", emergencyContact: { name: "Manoj Sharma", phone: "98450-20008", relationship: "Brother" } },
  { patientId: "H3-P005", name: "Naveen Kumar J", phone: "98450-20009", age: 66, gender: "male" as const, bloodType: "O-", priority: 2 as const, condition: "Hepatocellular carcinoma Segment VI, 4.2 cm, BCLC Stage A, planned for TACE", address: "23 Whitefield Main Road, Bengaluru 560066", emergencyContact: { name: "Latha J", phone: "98450-20010", relationship: "Wife" } },
]

// ─── Hospital 4: Manipal Hyderabad ──────────────────────────────────────────
const H4 = HOSPITALS[3].facilityId
const H4_DOCTORS = [
  { name: "Dr. Ashwin Boura", mpin: "411001", specialization: "Neurosurgery", phone: "98400-10001" },
  { name: "Dr. Kavitha Reddy", mpin: "411002", specialization: "Rheumatology", phone: "98400-10002" },
  { name: "Dr. Prasad Menon", mpin: "411003", specialization: "Gastroenterology", phone: "98400-10003" },
  { name: "Dr. Swathi Rao", mpin: "411004", specialization: "Paediatric Surgery", phone: "98400-10004" },
  { name: "Dr. Kiran Kumar", mpin: "411005", specialization: "General Medicine", phone: "98400-10005" },
]

const H4_PATIENTS = [
  { patientId: "H4-P001", name: "Ravindra Nath Mishra", phone: "98400-20001", age: 54, gender: "male" as const, bloodType: "A+", priority: 1 as const, condition: "Acute subdural haematoma following fall at home, GCS 12, emergency craniotomy planned", address: "56 Ameerpet, Hyderabad 500016", emergencyContact: { name: "Sarojini Mishra", phone: "98400-20002", relationship: "Wife" } },
  { patientId: "H4-P002", name: "Uma Maheshwari", phone: "98400-20003", age: 38, gender: "female" as const, bloodType: "B+", priority: 2 as const, condition: "Systemic lupus erythematosus flare, multi-joint involvement, raised anti-dsDNA titre", address: "78 Banjara Hills Road 12, Hyderabad 500034", emergencyContact: { name: "Ravi Maheshwari", phone: "98400-20004", relationship: "Husband" } },
  { patientId: "H4-P003", name: "Ganesh Iyer", phone: "98400-20005", age: 47, gender: "male" as const, bloodType: "O+", priority: 3 as const, condition: "Choledocholithiasis with acute cholangitis, ERCP done, CBD stent placed", address: "34 SR Nagar, Hyderabad 500020", emergencyContact: { name: "Meera Iyer", phone: "98400-20006", relationship: "Wife" } },
  { patientId: "H4-P004", name: "Anjali Verma", phone: "98400-20007", age: 8, gender: "female" as const, bloodType: "AB+", priority: 2 as const, condition: "Intussusception, paediatric, ultrasound confirmed ileocolic type, under observation", address: "90 Kukatpally Housing Board, Hyderabad 500072", emergencyContact: { name: "Sanjay Verma", phone: "98400-20008", relationship: "Father" } },
  { patientId: "H4-P005", name: "Satyanarayana Murthy", phone: "98400-20009", age: 70, gender: "male" as const, bloodType: "A-", priority: 2 as const, condition: "Benign prostatic hyperplasia with recurrent UTI, PSA 6.8 ng/mL, uroflowmetry done", address: "12 Dilsukhnagar, Hyderabad 500060", emergencyContact: { name: "Lakshmi Murthy", phone: "98400-20010", relationship: "Wife" } },
]

// ─── All Staff (non-doctor roles per hospital) ─────────────────────────────
function makeStaff(hospitalIndex: number, facilityId: string) {
  const staffSets = [
    [
      { name: "Anand Kulkarni", mpin: "100100", role: "admin" as const, phone: "98201-30001" },
      { name: "Pooja Sawant", mpin: "333001", role: "receptionist" as const, phone: "98201-30002" },
      { name: "Rajesh Bhatia", mpin: "444001", role: "pharmacist" as const, phone: "98201-30003" },
      { name: "Sunita Kerkar", mpin: "555001", role: "hr" as const, phone: "98201-30004" },
    ],
    [
      { name: "Manish Choudhary", mpin: "200100", role: "admin" as const, phone: "98111-30001" },
      { name: "Rekha Singh", mpin: "333101", role: "receptionist" as const, phone: "98111-30002" },
      { name: "Vikas Sethi", mpin: "444101", role: "pharmacist" as const, phone: "98111-30003" },
      { name: "Deepa Nair", mpin: "555101", role: "hr" as const, phone: "98111-30004" },
    ],
    [
      { name: "Raghunandan M", mpin: "300100", role: "admin" as const, phone: "98450-30001" },
      { name: "Geetha Prakash", mpin: "333201", role: "receptionist" as const, phone: "98450-30002" },
      { name: "Prakash Hegde", mpin: "444201", role: "pharmacist" as const, phone: "98450-30003" },
      { name: "Shobha Kamath", mpin: "555201", role: "hr" as const, phone: "98450-30004" },
    ],
    [
      { name: "Sunil Reddy", mpin: "400100", role: "admin" as const, phone: "98400-30001" },
      { name: "Padmavathi K", mpin: "333301", role: "receptionist" as const, phone: "98400-30002" },
      { name: "Rajendra Prasad", mpin: "444301", role: "pharmacist" as const, phone: "98400-30003" },
    ],
  ]
  return staffSets[hospitalIndex].map((s) => ({
    ...s,
    facilityType: "hospital" as const,
    facilityId,
    active: true,
  }))
}

// ─── Ward Templates per Hospital ────────────────────────────────────────────
function makeWards(facilityId: string) {
  return [
    { name: `Emergency - ${facilityId}`, type: "emergency" as const, floor: 1, capacity: 12, facilityId, occupied: 7, features: ["24/7 Monitoring", "Resuscitation Bay", "Trauma Bay"], description: "24-hour emergency and trauma care" },
    { name: `ICU - ${facilityId}`, type: "icu" as const, floor: 2, capacity: 10, facilityId, occupied: 6, features: ["Ventilators", "Cardiac Monitors", "Dialysis Access"], description: "Intensive care with multi-parameter monitoring" },
    { name: `General Ward A - ${facilityId}`, type: "normal" as const, floor: 3, capacity: 20, facilityId, occupied: 14, features: ["AC", "Hot Water"], description: "General medical ward" },
    { name: `General Ward B - ${facilityId}`, type: "normal" as const, floor: 3, capacity: 16, facilityId, occupied: 10, features: ["AC"], description: "Surgical ward" },
    { name: `Consultation - ${facilityId}`, type: "consultation" as const, floor: 4, capacity: 6, facilityId, occupied: 3, features: ["Privacy Curtains"], description: "Outpatient consultation rooms" },
  ]
}

function makeBeds(wards: any[], facilityId: string) {
  const beds: any[] = []
  let bedCounter = 1
  for (const ward of wards) {
    const occupiedCount = Math.min(ward.occupied, ward.capacity)
    for (let i = 1; i <= ward.capacity; i++) {
      const isOccupied = i <= occupiedCount
      const isMaintenance = !isOccupied && i === ward.capacity
      beds.push({
        bedNumber: `${facilityId}-B${String(bedCounter).padStart(3, "0")}`,
        wardId: ward._id,
        ward: ward.name,
        facilityId,
        floor: ward.floor,
        status: isMaintenance ? "maintenance" : isOccupied ? "occupied" : "available",
        features: ward.features?.slice(0, 1) || [],
      })
      bedCounter++
    }
  }
  return beds
}

// ─── Realistic Medical Data ─────────────────────────────────────────────────
const MEDICAL_DATA = {
  // Apollo Mumbai patients
  "H1-P001": {
    cases: [
      {
        diagnosis: "ST-Elevation Myocardial Infarction (STEMI) — anterior wall",
        symptoms: ["crushing chest pain", "diaphoresis", "shortness of breath", "nausea", "radiating pain to left arm"],
        notes: "ECG shows ST elevation in leads V1-V4. Troponin I: 8.4 ng/mL (critically elevated). Started on dual antiplatelet therapy (Aspirin 325mg + Clopidogrel 600mg loading). Emergent cardiac catheterisation planned.",
        vitals: { temperature: 37.1, bloodPressure: "158/96", heartRate: 108, respiratoryRate: 24, oxygenSaturation: 93 },
        allergies: ["Penicillin"],
        generalInfo: { age: 62, heightCm: 170, weightKg: 82 },
        status: "active" as const,
      },
    ],
    prescriptions: [
      {
        medications: [
          { name: "Aspirin", dosage: "325mg", frequency: "Once daily", duration: "Lifelong", instructions: "After meal, crush tablet if unable to swallow" },
          { name: "Clopidogrel", dosage: "75mg", frequency: "Once daily", duration: "12 months", instructions: "After loading dose of 600mg" },
          { name: "Atorvastatin", dosage: "80mg", frequency: "At bedtime", duration: "Lifelong", instructions: "Statin therapy for secondary prevention" },
          { name: "Metoprolol Succinate", dosage: "50mg", frequency: "Once daily", duration: "Long-term", instructions: "Monitor HR, hold if HR < 55 bpm" },
          { name: "Enalapril", dosage: "5mg", frequency: "Once daily", duration: "Long-term", instructions: "Start low, titrate based on BP and renal function" },
        ],
        notes: "Post-PCI medication regimen. Follow-up in 2 weeks with cardiology.",
        status: "active" as const,
      },
    ],
    tests: [
      {
        testName: "12-Lead ECG", testType: "Cardiac", category: "Cardiology", priority: "urgent",
        results: [
          { parameter: "Rate", value: "108", unit: "bpm", referenceRange: "60-100", status: "abnormal" },
          { parameter: "Rhythm", value: "Sinus tachycardia", status: "abnormal" },
          { parameter: "ST Segment", value: "Elevation V1-V4", status: "critical" },
          { parameter: "Q Waves", value: "Present in V1-V3", status: "abnormal" },
        ],
        status: "completed" as const,
        notes: "Anterior STEMI — emergent catheterisation indicated",
      },
      {
        testName: "Cardiac Biomarkers", testType: "Blood Test", category: "Cardiology", priority: "urgent",
        results: [
          { parameter: "Troponin I", value: "8.4", unit: "ng/mL", referenceRange: "< 0.04", status: "critical" },
          { parameter: "CK-MB", value: "86", unit: "U/L", referenceRange: "0-25", status: "critical" },
          { parameter: "BNP", value: "420", unit: "pg/mL", referenceRange: "< 100", status: "abnormal" },
        ],
        status: "completed" as const,
      },
      {
        testName: "Complete Blood Count", testType: "Blood Test", category: "Haematology", priority: "normal",
        results: [
          { parameter: "Haemoglobin", value: "13.8", unit: "g/dL", referenceRange: "13.0-17.0", status: "normal" },
          { parameter: "WBC", value: "11200", unit: "/μL", referenceRange: "4000-11000", status: "abnormal" },
          { parameter: "Platelets", value: "245000", unit: "/μL", referenceRange: "150000-400000", status: "normal" },
        ],
        status: "completed" as const,
      },
      {
        testName: "Lipid Profile", testType: "Blood Test", category: "Biochemistry", priority: "normal",
        results: [
          { parameter: "Total Cholesterol", value: "264", unit: "mg/dL", referenceRange: "< 200", status: "abnormal" },
          { parameter: "LDL", value: "178", unit: "mg/dL", referenceRange: "< 100", status: "abnormal" },
          { parameter: "HDL", value: "36", unit: "mg/dL", referenceRange: "> 40", status: "abnormal" },
          { parameter: "Triglycerides", value: "248", unit: "mg/dL", referenceRange: "< 150", status: "abnormal" },
        ],
        status: "completed" as const,
      },
    ],
    appointments: [
      { type: "emergency" as const, priority: 1 as const, status: "completed" as const, reason: "Acute chest pain — emergency admission", duration: 60 },
      { type: "followup" as const, priority: 2 as const, status: "scheduled" as const, reason: "Post-PCI follow-up with cardiology", duration: 30 },
    ],
  },
  "H1-P002": {
    cases: [
      {
        diagnosis: "Uncontrolled Type 2 Diabetes Mellitus with diabetic foot ulcer",
        symptoms: ["polyuria", "polydipsia", "weight loss", "foot pain", "wound drainage"],
        notes: "HbA1c 9.2%. Right foot plantar aspect 2.5cm x 1.8cm ulcer, Wagner Grade 2. Offloading advised. Wound culture pending.",
        vitals: { temperature: 37.4, bloodPressure: "142/88", heartRate: 82, respiratoryRate: 18, oxygenSaturation: 97 },
        allergies: ["Sulfa drugs"],
        generalInfo: { age: 45, heightCm: 168, weightKg: 91 },
        status: "active" as const,
      },
    ],
    prescriptions: [
      {
        medications: [
          { name: "Metformin", dosage: "1000mg", frequency: "Twice daily", duration: "Long-term", instructions: "With meals, check renal function in 3 months" },
          { name: "Glimepiride", dosage: "2mg", frequency: "Once daily", duration: "Long-term", instructions: "Before breakfast, monitor for hypoglycaemia" },
          { name: "Insulin Glargine", dosage: "22 units", frequency: "At bedtime", duration: "Till HbA1c < 7%", instructions: "Basal insulin, titrate by 2 units every 3 days" },
          { name: "Pantoprazole", dosage: "40mg", frequency: "Once daily", duration: "4 weeks", instructions: "Before breakfast" },
        ],
        status: "active" as const,
      },
    ],
    tests: [
      {
        testName: "HbA1c", testType: "Blood Test", category: "Endocrinology", priority: "high",
        results: [
          { parameter: "HbA1c", value: "9.2", unit: "%", referenceRange: "< 7.0", status: "critical" },
          { parameter: "Fasting Glucose", value: "218", unit: "mg/dL", referenceRange: "70-110", status: "critical" },
          { parameter: "Post-prandial Glucose", value: "342", unit: "mg/dL", referenceRange: "< 140", status: "critical" },
        ],
        status: "completed" as const,
      },
    ],
    appointments: [
      { type: "consultation" as const, priority: 2 as const, status: "completed" as const, reason: "Diabetic foot ulcer — initial assessment", duration: 30 },
      { type: "followup" as const, priority: 3 as const, status: "scheduled" as const, reason: "Wound review and HbA1c recheck in 2 weeks", duration: 20 },
    ],
  },
  "H1-P003": {
    cases: [
      {
        diagnosis: "Bilateral knee osteoarthritis Kellgren-Lawrence Grade 3",
        symptoms: ["bilateral knee pain", "morning stiffness", "difficulty climbing stairs", "reduced range of motion"],
        notes: "X-ray bilateral knees: joint space narrowing, osteophytes, subchondral sclerosis. VAS pain score 7/10. Pre-operative workup for TKR initiated.",
        vitals: { temperature: 36.8, bloodPressure: "128/78", heartRate: 72, respiratoryRate: 16, oxygenSaturation: 98 },
        allergies: [],
        generalInfo: { age: 55, heightCm: 155, weightKg: 72 },
        status: "active" as const,
      },
    ],
    prescriptions: [
      {
        medications: [
          { name: "Aceclofenac", dosage: "100mg", frequency: "Twice daily", duration: "2 weeks", instructions: "With food, take with PPI" },
          { name: "Paracetamol", dosage: "500mg", frequency: "Three times daily", duration: "As needed", instructions: "For breakthrough pain" },
          { name: "Calcium + Vitamin D3", dosage: "500mg + 250 IU", frequency: "Once daily", duration: "3 months", instructions: "For bone health pre-surgery" },
        ],
        status: "active" as const,
      },
    ],
    tests: [
      {
        testName: "Bilateral Knee X-Ray (AP + Lateral)", testType: "Imaging", category: "Radiology", priority: "normal",
        results: [
          { parameter: "Joint Space", value: "Narrowed bilaterally", status: "abnormal" },
          { parameter: "Osteophytes", value: "Present — medial and lateral compartments", status: "abnormal" },
          { parameter: "Kellgren-Lawrence Grade", value: "Grade 3", status: "abnormal" },
        ],
        status: "completed" as const,
      },
    ],
    appointments: [
      { type: "consultation" as const, priority: 3 as const, status: "completed" as const, reason: "Pre-operative assessment for bilateral TKR", duration: 45 },
    ],
  },
  // Fortis Delhi patients
  "H2-P001": {
    cases: [
      {
        diagnosis: "Severe aortic stenosis with reduced LVEF — pre-operative assessment",
        symptoms: ["exertional dyspnoea", "syncope on exertion", "angina", "fatigue", "peripheral oedema"],
        notes: "Echo: AVA 0.7 cm², mean gradient 52 mmHg, LVEF 35%. Heart Team discussion: TAVR vs SAVR. NT-proBNP 2800 pg/mL.",
        vitals: { temperature: 36.6, bloodPressure: "108/64", heartRate: 88, respiratoryRate: 22, oxygenSaturation: 91 },
        allergies: ["Codeine"],
        generalInfo: { age: 71, heightCm: 165, weightKg: 68 },
        status: "active" as const,
      },
    ],
    prescriptions: [
      {
        medications: [
          { name: "Furosemide", dosage: "40mg", frequency: "Once daily", duration: "Long-term", instructions: "Monitor electrolytes and renal function" },
          { name: "Carvedilol", dosage: "12.5mg", frequency: "Twice daily", duration: "Long-term", instructions: "Titrate to max tolerated dose" },
          { name: "Warfarin", dosage: "5mg", frequency: "Once daily", duration: "Pre-operative", instructions: "Target INR 2.0-3.0, hold 3 days pre-surgery" },
        ],
        status: "active" as const,
      },
    ],
    tests: [
      {
        testName: "Transthoracic Echocardiography", testType: "Cardiac", category: "Cardiology", priority: "urgent",
        results: [
          { parameter: "LVEF", value: "35", unit: "%", referenceRange: "55-70", status: "critical" },
          { parameter: "Aortic Valve Area", value: "0.7", unit: "cm²", referenceRange: "3.0-4.0", status: "critical" },
          { parameter: "Mean Gradient", value: "52", unit: "mmHg", referenceRange: "< 25", status: "critical" },
          { parameter: "LVEDD", value: "58", unit: "mm", referenceRange: "35-56", status: "abnormal" },
        ],
        status: "completed" as const,
        notes: "Severe aortic stenosis — Heart Team review recommended",
      },
      {
        testName: "Coronary Angiography", testType: "Cardiac", category: "Cardiology", priority: "urgent",
        results: [
          { parameter: "LAD", value: "40% proximal stenosis", status: "abnormal" },
          { parameter: "LCx", value: "No significant disease", status: "normal" },
          { parameter: "RCA", value: "30% mid-vessel stenosis", status: "normal" },
        ],
        status: "completed" as const,
      },
    ],
    appointments: [
      { type: "emergency" as const, priority: 1 as const, status: "completed" as const, reason: "Syncope on exertion — emergency cardiology consult", duration: 60 },
      { type: "followup" as const, priority: 1 as const, status: "scheduled" as const, reason: "Heart Team meeting — TAVR decision", duration: 45 },
    ],
  },
  "H2-P004": {
    cases: [
      {
        diagnosis: "Preeclampsia — severe features, 34 weeks gestation",
        symptoms: ["headache", "visual disturbances", "epigastric pain", "facial oedema", "reduced foetal movements"],
        notes: "BP 160/110 despite labetalol. Proteinuria 3+. LFTs deranged: AST 180, ALT 210. Platelets 98,000. LDH elevated. Anticipating HELLP syndrome. MgSO4 infusion started. Dexamethasone for foetal lung maturity.",
        vitals: { temperature: 37.0, bloodPressure: "160/110", heartRate: 96, respiratoryRate: 20, oxygenSaturation: 96 },
        allergies: [],
        generalInfo: { age: 30, heightCm: 160, weightKg: 68 },
        status: "active" as const,
      },
    ],
    prescriptions: [
      {
        medications: [
          { name: "Labetalol", dosage: "200mg", frequency: "Twice daily", duration: "Till delivery", instructions: "Monitor BP, hold if HR < 60" },
          { name: "Magnesium Sulphate", dosage: "4g in 100mL NS", frequency: "Loading dose then 1g/hr", duration: "24 hours post-delivery", instructions: "Monitor reflexes, urine output, respiratory rate" },
          { name: "Dexamethasone", dosage: "6mg", frequency: "Twice daily", duration: "2 doses", instructions: "For foetal lung maturity" },
          { name: "Labetalol IV", dosage: "20mg", frequency: "Every 20 min PRN", duration: "As needed", instructions: "For BP spikes > 160/110" },
        ],
        status: "active" as const,
      },
    ],
    tests: [
      {
        testName: "Pre-eclampsia Panel", testType: "Blood Test", category: "Obstetrics", priority: "urgent",
        results: [
          { parameter: "Platelet Count", value: "98000", unit: "/μL", referenceRange: "150000-400000", status: "critical" },
          { parameter: "AST", value: "180", unit: "U/L", referenceRange: "5-40", status: "critical" },
          { parameter: "ALT", value: "210", unit: "U/L", referenceRange: "7-56", status: "critical" },
          { parameter: "LDH", value: "480", unit: "U/L", referenceRange: "140-280", status: "abnormal" },
          { parameter: "Uric Acid", value: "7.8", unit: "mg/dL", referenceRange: "2.5-7.0", status: "abnormal" },
          { parameter: "Creatinine", value: "1.1", unit: "mg/dL", referenceRange: "0.5-1.0", status: "abnormal" },
        ],
        status: "completed" as const,
        notes: "HELLP syndrome workup — awaiting peripheral smear",
      },
    ],
    appointments: [
      { type: "emergency" as const, priority: 1 as const, status: "completed" as const, reason: "Severe preeclampsia — emergency obstetric admission", duration: 60 },
    ],
  },
  // Narayana Health patients
  "H3-P001": {
    cases: [
      {
        diagnosis: "Triple vessel coronary artery disease — planned CABG x3",
        symptoms: ["exertional angina", "dyspnoea on mild exertion", "fatigue", "history of NSTEMI"],
        notes: "CAG: LAD 90% proximal, LCx 80% diagonal, RCA 85% mid. LVEF 40%. EuroSCORE II: 4.2%. Planned for on-pump CABG x3. Optimised with beta-blockers and statins pre-op.",
        vitals: { temperature: 36.7, bloodPressure: "122/74", heartRate: 68, respiratoryRate: 18, oxygenSaturation: 96 },
        allergies: ["Morphine"],
        generalInfo: { age: 58, heightCm: 172, weightKg: 78 },
        status: "active" as const,
      },
    ],
    prescriptions: [
      {
        medications: [
          { name: "Aspirin", dosage: "150mg", frequency: "Once daily", duration: "Lifelong", instructions: "Discontinue 5 days pre-op" },
          { name: "Atorvastatin", dosage: "40mg", frequency: "At bedtime", duration: "Lifelong", instructions: "Continue pre and post-op" },
          { name: "Bisoprolol", dosage: "5mg", frequency: "Once daily", duration: "Long-term", instructions: "Target HR 60-70 bpm" },
          { name: "Nitroglycerin SL", dosage: "0.4mg", frequency: "Sublingual PRN", duration: "As needed", instructions: "For chest pain episodes" },
        ],
        status: "active" as const,
      },
    ],
    tests: [
      {
        testName: "Coronary Angiography", testType: "Cardiac", category: "Cardiology", priority: "urgent",
        results: [
          { parameter: "LAD", value: "90% proximal stenosis", status: "critical" },
          { parameter: "LCx/Diagonal", value: "80% stenosis", status: "abnormal" },
          { parameter: "RCA", value: "85% mid-vessel stenosis", status: "critical" },
          { parameter: "LVEF", value: "40", unit: "%", referenceRange: "55-70", status: "abnormal" },
        ],
        status: "completed" as const,
      },
    ],
    appointments: [
      { type: "consultation" as const, priority: 1 as const, status: "completed" as const, reason: "Pre-CABG cardiac surgery consultation", duration: 60 },
      { type: "consultation" as const, priority: 1 as const, status: "scheduled" as const, reason: "Pre-operative anaesthesia review", duration: 30 },
    ],
  },
  "H3-P005": {
    cases: [
      {
        diagnosis: "Hepatocellular carcinoma — BCLC Stage A, Segment VI, 4.2 cm",
        symptoms: ["right upper quadrant pain", "weight loss", "fatigue", "early satiety"],
        notes: "CT abdomen: 4.2 cm HCC segment VI, no portal vein invasion, no extrahepatic spread. AFP 380 ng/mL. Child-Pugh A. Planned for TACE followed by assessment for surgical resection.",
        vitals: { temperature: 36.9, bloodPressure: "118/72", heartRate: 76, respiratoryRate: 16, oxygenSaturation: 97 },
        allergies: ["Iodine contrast (mild reaction)"],
        generalInfo: { age: 66, heightCm: 168, weightKg: 64 },
        status: "active" as const,
      },
    ],
    prescriptions: [
      {
        medications: [
          { name: "Sorafenib", dosage: "400mg", frequency: "Twice daily", duration: "Till progression", instructions: "Take with food, monitor for hand-foot syndrome" },
          { name: "Pantoprazole", dosage: "40mg", frequency: "Once daily", duration: "Long-term", instructions: "GI protection" },
          { name: "Ursodeoxycholic Acid", dosage: "300mg", frequency: "Twice daily", duration: "3 months", instructions: "Hepatoprotection" },
        ],
        status: "active" as const,
      },
    ],
    tests: [
      {
        testName: "Triple Phase CT Abdomen", testType: "Imaging", category: "Radiology", priority: "urgent",
        results: [
          { parameter: "Lesion Size", value: "4.2 x 3.8 cm", status: "abnormal" },
          { parameter: "Location", value: "Segment VI", status: "abnormal" },
          { parameter: "Portal Vein", value: "No invasion", status: "normal" },
          { parameter: "AFP", value: "380", unit: "ng/mL", referenceRange: "< 10", status: "critical" },
        ],
        status: "completed" as const,
      },
    ],
    appointments: [
      { type: "consultation" as const, priority: 1 as const, status: "completed" as const, reason: "Oncology review for HCC management plan", duration: 45 },
    ],
  },
  // Manipal Hyderabad patients
  "H4-P001": {
    cases: [
      {
        diagnosis: "Acute subdural haematoma — traumatic, right frontoparietal",
        symptoms: ["altered sensorium", "headache", "vomiting", "right-sided weakness"],
        notes: "Non-contrast CT head: right frontoparietal ASDH 12mm midline shift. GCS 12 (E3V4M5). Emergency craniotomy and haematoma evacuation planned. Neurosurgical and neuroanaesthesia team on standby.",
        vitals: { temperature: 36.4, bloodPressure: "148/92", heartRate: 64, respiratoryRate: 14, oxygenSaturation: 95 },
        allergies: [],
        generalInfo: { age: 54, heightCm: 170, weightKg: 75 },
        status: "active" as const,
      },
    ],
    prescriptions: [
      {
        medications: [
          { name: "Mannitol", dosage: "100mL of 20%", frequency: "Every 6 hours", duration: "48-72 hours", instructions: "ICP management, monitor electrolytes" },
          { name: "Levetiracetam", dosage: "1000mg", frequency: "Twice daily", duration: "7 days", instructions: "Seizure prophylaxis" },
          { name: "Pantoprazole", dosage: "40mg", frequency: "Once daily", duration: "Till oral intake", instructions: "Stress ulcer prophylaxis" },
          { name: "Paracetamol IV", dosage: "1g", frequency: "Every 6 hours", duration: "As needed", instructions: "For fever control" },
        ],
        status: "active" as const,
      },
    ],
    tests: [
      {
        testName: "Non-Contrast CT Head", testType: "Imaging", category: "Neuroradiology", priority: "urgent",
        results: [
          { parameter: "Haematoma", value: "Right frontoparietal, 12mm thickness", status: "critical" },
          { parameter: "Midline Shift", value: "12mm to left", status: "critical" },
          { parameter: "GCS", value: "12 (E3V4M5)", status: "abnormal" },
          { parameter: "Pupils", value: "Right dilated 4mm, sluggish reaction", status: "critical" },
        ],
        status: "completed" as const,
        notes: "Neurosurgical emergency — proceed to OT",
      },
    ],
    appointments: [
      { type: "emergency" as const, priority: 1 as const, status: "completed" as const, reason: "Traumatic head injury — neurosurgical emergency", duration: 60 },
    ],
  },
  "H4-P004": {
    cases: [
      {
        diagnosis: "Intussusception — paediatric, ileocolic type",
        symptoms: ["colicky abdominal pain", "currant jelly stools", "vomiting", "abdominal distension"],
        notes: "Ultrasound abdomen: ileocolic intussusception, target sign positive. No perforation. Attempted pneumatic reduction under fluoroscopy — successful. Under observation for 24 hours.",
        vitals: { temperature: 37.8, bloodPressure: "94/58", heartRate: 118, respiratoryRate: 28, oxygenSaturation: 97 },
        allergies: [],
        generalInfo: { age: 8, heightCm: 122, weightKg: 22 },
        status: "active" as const,
      },
    ],
    prescriptions: [
      {
        medications: [
          { name: "IV Normal Saline", dosage: "500mL", frequency: "Over 4 hours", duration: "24 hours", instructions: "Maintenance hydration" },
          { name: "Paracetamol", dosage: "15mg/kg", frequency: "Every 6 hours", duration: "As needed", instructions: "For pain and fever" },
          { name: "Metronidazole", dosage: "7.5mg/kg", frequency: "Every 8 hours", duration: "3 days", instructions: "IV, for gut flora coverage" },
          { name: "Ceftriaxone", dosage: "50mg/kg", frequency: "Once daily", duration: "3 days", instructions: "IV, empirical antibiotics" },
        ],
        status: "active" as const,
      },
    ],
    tests: [
      {
        testName: "Ultrasound Abdomen", testType: "Imaging", category: "Radiology", priority: "urgent",
        results: [
          { parameter: "Intussusception", value: "Ileocolic type confirmed", status: "critical" },
          { parameter: "Target Sign", value: "Positive", status: "abnormal" },
          { parameter: "Perforation", value: "Not seen", status: "normal" },
          { parameter: "Free Fluid", value: "Minimal", status: "abnormal" },
        ],
        status: "completed" as const,
        notes: "Successful pneumatic reduction — observe 24 hours",
      },
    ],
    appointments: [
      { type: "emergency" as const, priority: 2 as const, status: "completed" as const, reason: "Paediatric acute abdomen — suspected intussusception", duration: 45 },
    ],
  },
}

// ─── Main Seed Function ─────────────────────────────────────────────────────
export async function seedSampleDatabase() {
  await dbConnect()

  const existing = await UserModel.findOne({ facilityId: H1 })
  if (existing) {
    return { success: true, message: "Sample data already present — reset first to reseed.", stats: null }
  }

  console.log("[seed] Creating realistic mock dataset across 4 hospitals...")

  const stats = { hospitals: 0, users: 0, patients: 0, wards: 0, beds: 0, cases: 0, prescriptions: 0, testReports: 0, appointments: 0, notifications: 0, shifts: 0, doctorProfiles: 0, caseEvents: 0, facilitySettings: 0 }

  // ── 1. Create Facility Documents ────────────────────────────────────────
  const FacilityModel = mongoose.models.Facility || mongoose.model("Facility", new mongoose.Schema({
    facilityId: { type: String, required: true, unique: true },
    facilityType: String,
    basic: { name: String, phone: String, address: String, email: String },
    location: { address: String, city: String, district: String, state: String },
  }, { timestamps: true, strict: false, collection: "facilities" }))

  for (const h of HOSPITALS) {
    await FacilityModel.create({
      facilityId: h.facilityId,
      facilityType: h.type,
      basic: { name: h.name, phone: h.phone, address: h.address, email: h.email },
      location: { address: h.address, city: h.city, district: h.district, state: h.state },
    })
    stats.hospitals++
  }

  // ── 2. Create Staff for Each Hospital ───────────────────────────────────
  const allDoctorDocs: Record<string, any[]> = { [H1]: [], [H2]: [], [H3]: [], [H4]: [] }
  const allStaffDocs: Record<string, any[]> = { [H1]: [], [H2]: [], [H3]: [], [H4]: [] }
  const hospitalDoctorArrays = [H1_DOCTORS, H2_DOCTORS, H3_DOCTORS, H4_DOCTORS]
  const hospitalFacilityIds = [H1, H2, H3, H4]

  // MPINs are globally unique and a partially-seeded DB may already contain
  // some sample users (e.g. Dr. Priya Sharma 111001 under FAC-HOSP-001).
  // Reuse those docs instead of crashing on duplicate-key errors.
  async function findOrCreateUser(data: any) {
    const existingUser = await UserModel.findOne({ mpin: data.mpin })
    if (existingUser) return { doc: existingUser, created: false }
    return { doc: await UserModel.create(data), created: true }
  }

  // Superadmin is global (one MPIN) — create/reuse once, not once per hospital.
  const { created: superadminCreated } = await findOrCreateUser({
    name: "Super Admin", mpin: "999999", role: "superadmin", facilityId: H1, active: true,
  })
  if (superadminCreated) stats.users++

  for (let i = 0; i < 4; i++) {
    const fid = hospitalFacilityIds[i]

    // Hospital admin + support staff
    const staff = makeStaff(i, fid)
    for (const s of staff) {
      const { doc, created } = await findOrCreateUser(s)
      allStaffDocs[fid].push(doc)
      if (created) stats.users++
    }

    // Doctors
    for (const d of hospitalDoctorArrays[i]) {
      const { doc, created } = await findOrCreateUser({
        name: d.name,
        mpin: d.mpin,
        role: "doctor",
        specialization: d.specialization,
        phone: d.phone,
        facilityType: "hospital",
        facilityId: fid,
        active: true,
      })
      allDoctorDocs[fid].push(doc)
      if (created) stats.users++
    }
  }

  // ── 3. Create Wards + Beds per Hospital ─────────────────────────────────
  const allWardDocs: Record<string, any[]> = { [H1]: [], [H2]: [], [H3]: [], [H4]: [] }

  for (const fid of hospitalFacilityIds) {
    const wardTemplates = makeWards(fid)
    const wardDocs: any[] = []
    for (const w of wardTemplates) {
      const doc = await WardModel.create(w)
      wardDocs.push(doc)
      stats.wards++
    }
    allWardDocs[fid] = wardDocs

    const bedDocs = makeBeds(wardDocs, fid)
    await BedModel.create(bedDocs)
    stats.beds += bedDocs.length
  }

  // ── 4. Create Patients, Cases, Prescriptions, Tests, Appointments ───────
  const hospitalPatientArrays = [H1_PATIENTS, H2_PATIENTS, H3_PATIENTS, H4_PATIENTS]
  const allPatientDocs: Record<string, any[]> = { [H1]: [], [H2]: [], [H3]: [], [H4]: [] }

  for (let i = 0; i < 4; i++) {
    const fid = hospitalFacilityIds[i]
    const doctors = allDoctorDocs[fid]
    const patients = hospitalPatientArrays[i]

    for (let pIdx = 0; pIdx < patients.length; pIdx++) {
      const pData = patients[pIdx]
      const medData = MEDICAL_DATA[pData.patientId as keyof typeof MEDICAL_DATA]
      const assignedDoctor = doctors[pIdx % doctors.length]

      // Assign to an available bed if priority 1 or 2
      let assignedBed: any = null
      if (pData.priority <= 2) {
        const availableBed = await BedModel.findOne({ facilityId: fid, status: "available" })
        if (availableBed) {
          assignedBed = availableBed
          await BedModel.findByIdAndUpdate(availableBed._id, { status: "occupied", patientId: pData.patientId })
        }
      }

      const patientDoc = await PatientModel.create({
        ...pData,
        facilityId: fid,
        assigned: !!assignedBed,
        bedId: assignedBed?._id,
        assignedAt: assignedBed ? new Date() : undefined,
      })
      allPatientDocs[fid].push(patientDoc)
      stats.patients++

      if (!medData) continue

      // Create Cases
      for (const c of medData.cases) {
        const age = c.generalInfo?.age || pData.age
        const h = c.generalInfo?.heightCm || 165
        const w = c.generalInfo?.weightKg || 70
        const bmi = Math.round((w / ((h / 100) * (h / 100))) * 10) / 10

        const caseDoc = await CaseFileModel.create({
          patientId: patientDoc._id,
          patientName: patientDoc.name,
          doctorId: assignedDoctor._id,
          doctorName: assignedDoctor.name,
          facilityId: fid,
          facilityName: HOSPITALS[i].name,
          facilityType: "hospital",
          diagnosis: c.diagnosis,
          symptoms: c.symptoms,
          notes: c.notes,
          vitals: c.vitals,
          allergies: c.allergies,
          generalInfo: { age, heightCm: h, weightKg: w, bmi },
          status: c.status,
          revision: 1,
        })
        stats.cases++

        // Create Prescriptions
        for (const pr of medData.prescriptions) {
          await PrescriptionModel.create({
            caseFileId: caseDoc._id,
            patientId: patientDoc._id,
            patientName: patientDoc.name,
            doctorId: assignedDoctor._id,
            doctorName: assignedDoctor.name,
            facilityId: fid,
            facilityName: HOSPITALS[i].name,
            facilityType: "hospital",
            medications: pr.medications,
            notes: (pr as any).notes,
            status: pr.status,
            startDate: new Date(),
          })
          stats.prescriptions++
        }

        // Create Test Reports
        for (const t of medData.tests) {
          await TestReportModel.create({
            caseFileId: caseDoc._id,
            patientId: patientDoc._id,
            patientName: patientDoc.name,
            doctorId: assignedDoctor._id,
            doctorName: assignedDoctor.name,
            facilityId: fid,
            facilityName: HOSPITALS[i].name,
            facilityType: "hospital",
            testName: t.testName,
            testType: t.testType,
            category: t.category,
            priority: t.priority,
            results: t.results,
            status: t.status,
            reportDate: new Date(),
            notes: (t as any).notes,
          })
          stats.testReports++
        }

        // Create Appointments
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        for (let aIdx = 0; aIdx < medData.appointments.length; aIdx++) {
          const a = medData.appointments[aIdx]
          const hourOffset = 9 + aIdx * 2
          await AppointmentModel.create({
            patientId: patientDoc._id,
            patientName: patientDoc.name,
            patientPhone: patientDoc.phone,
            facilityId: fid,
            doctorId: assignedDoctor._id,
            doctorName: assignedDoctor.name,
            dateTime: new Date(today.getTime() + hourOffset * 3600000),
            duration: a.duration,
            status: a.status,
            priority: a.priority,
            type: a.type,
            reason: a.reason,
          })
          stats.appointments++
        }
      }
    }
  }

  // ── 4b. Demo lab + clinic (independent guards, so re-seeding a DB that
  // already has the hospitals still adds the login-box demo accounts) ──
  if (!(await FacilityModel.findOne({ facilityId: "LAB-001" }))) {
    await FacilityModel.create({
      facilityId: "LAB-001",
      facilityType: "lab",
      basic: { name: "CityCare Diagnostics Lab", phone: "022-4890-7001", address: "Shop 4, Crystal Plaza, Andheri West, Mumbai 400053", email: "desk@citycare-lab.example.com" },
      location: { address: "Shop 4, Crystal Plaza, Andheri West, Mumbai 400053", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra" },
    })
    stats.hospitals++
  }
  if (!(await UserModel.findOne({ mpin: "7001" }))) {
    await UserModel.create({
      name: "Ravi Menon", mpin: "7001", role: "lab_technician",
      specialization: "Pathology", phone: "98201-70001",
      facilityType: "lab", facilityId: "LAB-001", active: true,
    })
    stats.users++
  }
  if (!(await FacilityModel.findOne({ facilityId: "CLIN-001" }))) {
    await FacilityModel.create({
      facilityId: "CLIN-001",
      facilityType: "clinic",
      basic: { name: "GreenCross Clinic", phone: "022-4890-6001", address: "2nd Floor, Sunrise Chambers, Bandra West, Mumbai 400050", email: "care@greencross-clinic.example.com" },
      location: { address: "2nd Floor, Sunrise Chambers, Bandra West, Mumbai 400050", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra" },
    })
    stats.hospitals++
  }
  if (!(await UserModel.findOne({ mpin: "6001" }))) {
    await UserModel.create({
      name: "Dr. Meera Iyer", mpin: "6001", role: "doctor",
      specialization: "General Medicine", phone: "98201-60001",
      facilityType: "clinic", facilityId: "CLIN-001", active: true,
    })
    stats.users++
  }

  // ── 4c. Extras so EVERY feature has realistic data ─────────────────────
  // Covers: shifts roster, facility settings, detailed doctor profiles,
  // case event/audit trails, lab + clinic clinical data, generic cases for
  // patients without detailed medical data, and mirror data under the
  // pre-existing FAC-* facilities (the logins in the live DB).
  try {
    const dayAt = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); d.setHours(0, 0, 0, 0); return d }

    // Facility settings (labs/clinics auto-assign appointments)
    for (const fid of [...hospitalFacilityIds, "LAB-001", "CLIN-001", "FAC-HOSP-001", "FAC-CLINIC-001", "FAC-LAB-001"]) {
      const fac: any = await FacilityModel.findOne({ facilityId: fid }).lean()
      if (!fac) continue
      const isLabClinic = /LAB|CLIN/i.test(fid)
      await FacilitySettingModel.updateOne(
        { facilityId: fid },
        { $set: { facilityId: fid, facilityName: fac?.basic?.name, autoAssignAppointments: isLabClinic, updatedByName: "Sample seed" } },
        { upsert: true }
      )
      stats.facilitySettings++
    }

    // Detailed doctor profiles (registration-style records linked to login users)
    const doctorMpins = [...new Set([...H1_DOCTORS, ...H2_DOCTORS, ...H3_DOCTORS, ...H4_DOCTORS].map((d) => d.mpin))]
    for (const mpin of doctorMpins) {
      const u: any = await UserModel.findOne({ mpin, role: "doctor" }).lean()
      if (!u) continue
      if (await DoctorModel.exists({ userId: u._id })) continue
      const fac: any = await FacilityModel.findOne({ facilityId: u.facilityId }).lean()
      await DoctorModel.create({
        userId: u._id,
        facilityId: u.facilityId,
        basic: { fullName: u.name, qualification: "MBBS, MD", regNumber: `MCI-DEMO-${mpin}`, experience: "12 years", languages: ["English", "Hindi"] },
        specialization: { department: u.specialization || "General Medicine", primary: u.specialization || "General Medicine" },
        association: { hospitalName: fac?.basic?.name || u.facilityId, department: u.specialization || "General Medicine", designation: "Senior Consultant", opdRoom: "OPD-3" },
        availability: { available: true, opdDays: ["Mon", "Tue", "Wed", "Thu", "Fri"], opdTimings: "10:00 AM - 2:00 PM", emergencyDuty: true, onCall: true, consultStatus: "Available" },
        contact: { phone: u.phone, hospitalContact: fac?.basic?.phone },
        professional: { qualifications: "MBBS; MD (sample profile)", certifications: ["BLS", "ACLS"] },
      })
      stats.doctorProfiles++
    }

    // Mirror clinical data into the pre-existing FAC-* facilities.
    const facDoctor: any = await UserModel.findOne({ facilityId: "FAC-HOSP-001", role: "doctor" }).lean()
    const facAdmin: any = await UserModel.findOne({ facilityId: "FAC-HOSP-001", role: "admin" }).lean()
    if (facDoctor && facAdmin && !(await PatientModel.findOne({ patientId: "FAC-P001" }))) {
      const FAC_NAME = "Swasthara General Hospital"
      const facPatients = [
        { patientId: "FAC-P001", name: "Ashok Bhosale", phone: "98220-41001", age: 58, gender: "male" as const, bloodType: "B+", priority: 1 as const, condition: "Acute gastroenteritis with severe dehydration, IV fluids started", address: "Sai Nagar, Pune 411035", emergencyContact: { name: "Surekha Bhosale", phone: "98220-41002", relationship: "Wife" }, diagnosis: "Acute gastroenteritis with hypovolemic dehydration", meds: [{ name: "ORS", dosage: "200mL", frequency: "Every 2 hours", duration: "48 hours", instructions: "Oral rehydration after IV stabilisation" }, { name: "Ondansetron", dosage: "4mg", frequency: "Twice daily", duration: "3 days", instructions: "For vomiting" }, { name: "Pantoprazole", dosage: "40mg", frequency: "Once daily", duration: "5 days", instructions: "Before breakfast" }], tests: [{ testName: "Serum Electrolytes", testType: "Blood Test", category: "Biochemistry", priority: "urgent", results: [{ parameter: "Sodium", value: "128", unit: "mmol/L", referenceRange: "135-145", status: "critical" }, { parameter: "Potassium", value: "3.1", unit: "mmol/L", referenceRange: "3.5-5.1", status: "abnormal" }] }] },
        { patientId: "FAC-P002", name: "Rekha Jadhav", phone: "98220-41003", age: 34, gender: "female" as const, bloodType: "O+", priority: 2 as const, condition: "Iron deficiency anaemia — Hb 8.1 g/dL, fatigue and breathlessness on exertion", address: "Kothrud, Pune 411038", emergencyContact: { name: "Vilas Jadhav", phone: "98220-41004", relationship: "Husband" }, diagnosis: "Iron deficiency anaemia, moderate", meds: [{ name: "Ferrous Sulphate", dosage: "200mg", frequency: "Twice daily", duration: "3 months", instructions: "On empty stomach, with Vitamin C" }, { name: "Folic Acid", dosage: "5mg", frequency: "Once daily", duration: "1 month", instructions: "Daily" }], tests: [{ testName: "Complete Blood Count", testType: "Blood Test", category: "Haematology", priority: "high", results: [{ parameter: "Haemoglobin", value: "8.1", unit: "g/dL", referenceRange: "12.0-15.5", status: "critical" }, { parameter: "MCV", value: "68", unit: "fL", referenceRange: "80-100", status: "abnormal" }, { parameter: "Serum Ferritin", value: "9", unit: "ng/mL", referenceRange: "15-150", status: "abnormal" }] }] },
        { patientId: "FAC-P003", name: "Santosh Pawar", phone: "98220-41005", age: 47, gender: "male" as const, bloodType: "A+", priority: 3 as const, condition: "Uncontrolled hypertension 168/102, headache, under medication review", address: "Hadapsar, Pune 411028", emergencyContact: { name: "Manisha Pawar", phone: "98220-41006", relationship: "Wife" }, diagnosis: "Essential hypertension, uncontrolled", meds: [{ name: "Amlodipine", dosage: "10mg", frequency: "Once daily", duration: "Long-term", instructions: "Step-up therapy, review in 2 weeks" }, { name: "Telmisartan", dosage: "40mg", frequency: "Once daily", duration: "Long-term", instructions: "At bedtime" }], tests: [{ testName: "Lipid Profile", testType: "Blood Test", category: "Biochemistry", priority: "normal", results: [{ parameter: "Total Cholesterol", value: "238", unit: "mg/dL", referenceRange: "< 200", status: "abnormal" }, { parameter: "LDL", value: "152", unit: "mg/dL", referenceRange: "< 100", status: "abnormal" }] }] },
        { patientId: "FAC-P004", name: "Mohammed Salim", phone: "98220-41007", age: 63, gender: "male" as const, bloodType: "O-", priority: 2 as const, condition: "COPD exacerbation, SpO2 89% room air, on nebulisation", address: "Camp, Pune 411001", emergencyContact: { name: "Razia Salim", phone: "98220-41008", relationship: "Daughter" }, diagnosis: "Acute exacerbation of COPD", meds: [{ name: "Salbutamol Nebuliser", dosage: "5mg", frequency: "Every 6 hours", duration: "5 days", instructions: "Nebulisation" }, { name: "Prednisolone", dosage: "40mg", frequency: "Once daily", duration: "5 days", instructions: "Morning dose with food" }], tests: [{ testName: "Arterial Blood Gas", testType: "Blood Test", category: "Biochemistry", priority: "urgent", results: [{ parameter: "pO2", value: "58", unit: "mmHg", referenceRange: "75-100", status: "critical" }, { parameter: "pCO2", value: "52", unit: "mmHg", referenceRange: "35-45", status: "abnormal" }] }] },
      ]
      for (const p of facPatients) {
        let bedId: any = undefined
        if (p.priority <= 2) {
          const bed: any = await BedModel.findOne({ facilityId: "FAC-HOSP-001", status: "available" })
          if (bed) { bedId = bed._id; await BedModel.findByIdAndUpdate(bed._id, { status: "occupied", patientId: p.patientId }) }
        }
        const { diagnosis, meds, tests, ...pData } = p as any
        const patientDoc: any = await PatientModel.create({ ...pData, facilityId: "FAC-HOSP-001", assigned: !!bedId, bedId })
        stats.patients++
        const caseDoc: any = await CaseFileModel.create({
          patientId: patientDoc._id, patientName: patientDoc.name,
          doctorId: facDoctor._id, doctorName: facDoctor.name,
          facilityId: "FAC-HOSP-001", facilityName: FAC_NAME, facilityType: "hospital",
          diagnosis, symptoms: [p.condition], notes: p.condition,
          vitals: { temperature: 37.2, bloodPressure: p.priority === 3 ? "168/102" : "124/80", heartRate: 72 + p.priority * 6, respiratoryRate: 18, oxygenSaturation: p.priority === 2 ? 95 : 98 },
          allergies: [], generalInfo: { age: p.age, heightCm: 168, weightKg: 72, bmi: 25.5 },
          status: "active", revision: 1,
        })
        stats.cases++
        await PrescriptionModel.create({ caseFileId: caseDoc._id, patientId: patientDoc._id, patientName: patientDoc.name, doctorId: facDoctor._id, doctorName: facDoctor.name, facilityId: "FAC-HOSP-001", facilityName: FAC_NAME, facilityType: "hospital", medications: meds, status: "active", startDate: new Date() })
        stats.prescriptions++
        for (const t of tests) {
          await TestReportModel.create({ caseFileId: caseDoc._id, patientId: patientDoc._id, patientName: patientDoc.name, doctorId: facDoctor._id, doctorName: facDoctor.name, facilityId: "FAC-HOSP-001", facilityName: FAC_NAME, facilityType: "hospital", testName: t.testName, testType: t.testType, category: t.category, priority: t.priority, results: t.results, status: "completed", reportDate: new Date() })
          stats.testReports++
        }
        await AppointmentModel.create({ patientId: patientDoc._id, patientName: patientDoc.name, patientPhone: patientDoc.phone, facilityId: "FAC-HOSP-001", doctorId: facDoctor._id, doctorName: facDoctor.name, dateTime: new Date(dayAt(1).getTime() + 10 * 3600000), duration: 30, status: "scheduled", priority: p.priority, type: "followup", reason: `Review: ${diagnosis}` })
        stats.appointments++
      }
      // Remaining FAC patients (OPD-level, generic records filled below)
      for (const p of [
        { patientId: "FAC-P005", name: "Kavita Shinde", phone: "98220-41009", age: 26, gender: "female" as const, bloodType: "AB+", priority: 4 as const, condition: "Viral fever for 3 days, body ache, throat congestion", address: "Wakad, Pune 411057", emergencyContact: { name: "Nitin Shinde", phone: "98220-41010", relationship: "Husband" } },
        { patientId: "FAC-P006", name: "Deepali More", phone: "98220-41011", age: 19, gender: "female" as const, bloodType: "B+", priority: 4 as const, condition: "Migraine with aura, photophobia, nausea", address: "Baner, Pune 411045", emergencyContact: { name: "Sunil More", phone: "98220-41012", relationship: "Father" } },
      ]) {
        await PatientModel.create({ ...p, facilityId: "FAC-HOSP-001" })
        stats.patients++
      }
    }

    // Lab + clinic clinical data (sample LAB-001/CLIN-001 and live FAC-LAB-001/FAC-CLIN-001)
    async function ensurePatient(data: any) {
      const ex = await PatientModel.findOne({ patientId: data.patientId })
      if (ex) return ex
      stats.patients++
      return PatientModel.create(data)
    }
    const labCases: Array<{ fid: string; techMpin: string; facilityName: string }> = [
      { fid: "LAB-001", techMpin: "7001", facilityName: "CityCare Diagnostics Lab" },
      { fid: "FAC-LAB-001", techMpin: "7001", facilityName: "Swasthara Diagnostic Lab" },
    ]
    for (const lab of labCases) {
      const tech: any = await UserModel.findOne({ mpin: lab.techMpin, facilityId: lab.fid }).lean() || await UserModel.findOne({ mpin: lab.techMpin }).lean()
      if (!tech) continue
      const prefix = lab.fid === "LAB-001" ? "LAB" : "FACL"
      const lp = await ensurePatient({ patientId: `${prefix}-P001`, name: "Kiran Deshmukh", phone: "98220-42001", age: 39, gender: "male", bloodType: "O+", priority: 3, condition: "Walk-in blood test — routine health checkup panel", facilityId: lab.fid, address: "Andheri West, Mumbai 400053", emergencyContact: { name: "Smita Deshmukh", phone: "98220-42002", relationship: "Wife" } })
      const lp2 = await ensurePatient({ patientId: `${prefix}-P002`, name: "Geeta Nair", phone: "98220-42003", age: 52, gender: "female", bloodType: "A+", priority: 2, condition: "Diabetes screening — fasting sugar and HbA1c advised", facilityId: lab.fid, address: "Bandra West, Mumbai 400050", emergencyContact: { name: "Mohan Nair", phone: "98220-42004", relationship: "Husband" } })
      const labTests = [
        { pat: lp, testName: "Complete Blood Count", testType: "Blood Test", category: "Haematology", priority: "normal", status: "completed", results: [{ parameter: "Haemoglobin", value: "14.2", unit: "g/dL", referenceRange: "13.0-17.0", status: "normal" }, { parameter: "WBC", value: "6,800", unit: "/μL", referenceRange: "4000-11000", status: "normal" }, { parameter: "Platelets", value: "262,000", unit: "/μL", referenceRange: "150000-400000", status: "normal" }] },
        { pat: lp, testName: "Lipid Profile", testType: "Blood Test", category: "Biochemistry", priority: "normal", status: "in_progress", results: [] },
        { pat: lp2, testName: "HbA1c", testType: "Blood Test", category: "Endocrinology", priority: "high", status: "pending", results: [] },
        { pat: lp2, testName: "Fasting Blood Sugar", testType: "Blood Test", category: "Biochemistry", priority: "high", status: "completed", results: [{ parameter: "Fasting Glucose", value: "132", unit: "mg/dL", referenceRange: "70-110", status: "abnormal" }] },
      ]
      for (const t of labTests) {
        if (await TestReportModel.exists({ patientId: t.pat._id, testName: t.testName, facilityId: lab.fid })) continue
        await TestReportModel.create({ patientId: t.pat._id, patientName: t.pat.name, doctorId: tech._id, doctorName: tech.name, facilityId: lab.fid, facilityName: lab.facilityName, facilityType: "lab", testName: t.testName, testType: t.testType, category: t.category, priority: t.priority, results: t.results, status: t.status, reportDate: t.status === "completed" ? new Date() : undefined, notes: "Sample lab report" })
        stats.testReports++
      }
    }
    for (const clinic of [{ fid: "CLIN-001", name: "GreenCross Clinic" }, { fid: "FAC-CLINIC-001", name: "Swasthara Family Clinic" }]) {
      const doc: any = await UserModel.findOne({ facilityId: clinic.fid, role: "doctor" }).lean() || await UserModel.findOne({ mpin: "6001" }).lean()
      if (!doc) continue
      const prefix = clinic.fid === "CLIN-001" ? "CLIN" : "FACC"
      const cp = await ensurePatient({ patientId: `${prefix}-P001`, name: "Farah Ansari", phone: "98220-43001", age: 31, gender: "female", bloodType: "B+", priority: 4, condition: "Upper respiratory tract infection — cough, cold, mild fever", facilityId: clinic.fid, address: "Bandra West, Mumbai 400050", emergencyContact: { name: "Imran Ansari", phone: "98220-43002", relationship: "Husband" } })
      const cp2 = await ensurePatient({ patientId: `${prefix}-P002`, name: "Rohit Saldanha", phone: "98220-43003", age: 45, gender: "male", bloodType: "O+", priority: 3, condition: "Low back pain radiating to left leg, 2 weeks", facilityId: clinic.fid, address: "Juhu, Mumbai 400049", emergencyContact: { name: "Priya Saldanha", phone: "98220-43004", relationship: "Wife" } })
      if (!(await AppointmentModel.exists({ patientId: cp._id, facilityId: clinic.fid }))) {
        await AppointmentModel.create({ patientId: cp._id, patientName: cp.name, patientPhone: cp.phone, facilityId: clinic.fid, doctorId: doc._id, doctorName: doc.name, dateTime: new Date(dayAt(0).getTime() + 11 * 3600000), duration: 20, status: "scheduled", priority: 3, type: "consultation", reason: "URTI consultation" })
        await AppointmentModel.create({ patientId: cp2._id, patientName: cp2.name, patientPhone: cp2.phone, facilityId: clinic.fid, doctorId: doc._id, doctorName: doc.name, dateTime: new Date(dayAt(1).getTime() + 12 * 3600000), duration: 30, status: "scheduled", priority: 3, type: "consultation", reason: "Low back pain evaluation" })
        stats.appointments += 2
      }
      if (!(await CaseFileModel.exists({ patientId: cp._id, facilityId: clinic.fid }))) {
        const cc: any = await CaseFileModel.create({ patientId: cp._id, patientName: cp.name, doctorId: doc._id, doctorName: doc.name, facilityId: clinic.fid, facilityName: clinic.name, facilityType: "clinic", diagnosis: "Acute upper respiratory tract infection", symptoms: ["cough", "nasal congestion", "mild fever", "sore throat"], notes: "Viral URTI, supportive care advised", vitals: { temperature: 38.1, bloodPressure: "118/76", heartRate: 88, respiratoryRate: 17, oxygenSaturation: 98 }, allergies: [], generalInfo: { age: cp.age, heightCm: 162, weightKg: 60, bmi: 22.9 }, status: "active", revision: 1 })
        stats.cases++
        await PrescriptionModel.create({ caseFileId: cc._id, patientId: cp._id, patientName: cp.name, doctorId: doc._id, doctorName: doc.name, facilityId: clinic.fid, facilityName: clinic.name, facilityType: "clinic", medications: [{ name: "Paracetamol", dosage: "500mg", frequency: "Three times daily", duration: "3 days", instructions: "As needed for fever" }, { name: "Cetirizine", dosage: "10mg", frequency: "Once daily at bedtime", duration: "5 days", instructions: "For nasal congestion" }], status: "active", startDate: new Date() })
        stats.prescriptions++
      }
    }

    // Generic case + pending lab + follow-up for every patient still lacking a case
    const allFidsForCases = [...hospitalFacilityIds, "FAC-HOSP-001"]
    const facNameFor = async (fid: string) => { const f: any = await FacilityModel.findOne({ facilityId: fid }).lean(); return f?.basic?.name || fid }
    const patientsAll: any[] = await PatientModel.find({ facilityId: { $in: allFidsForCases } }).lean()
    for (const p of patientsAll) {
      if (await CaseFileModel.exists({ patientId: p._id })) continue
      const doc: any = await UserModel.findOne({ facilityId: p.facilityId, role: "doctor" }).lean()
      if (!doc) continue
      const fname = await facNameFor(p.facilityId)
      const c: any = await CaseFileModel.create({
        patientId: p._id, patientName: p.name, doctorId: doc._id, doctorName: doc.name,
        facilityId: p.facilityId, facilityName: fname, facilityType: "hospital",
        diagnosis: p.condition, symptoms: ["Under evaluation"], notes: p.condition,
        vitals: { temperature: 37.0, bloodPressure: "122/80", heartRate: 74, respiratoryRate: 17, oxygenSaturation: 98 },
        allergies: [], generalInfo: { age: p.age, heightCm: 165, weightKg: 68, bmi: 25.0 },
        status: "active", revision: 1,
      })
      stats.cases++
      await TestReportModel.create({ caseFileId: c._id, patientId: p._id, patientName: p.name, doctorId: doc._id, doctorName: doc.name, facilityId: p.facilityId, facilityName: fname, facilityType: "hospital", testName: "Complete Blood Count", testType: "Blood Test", category: "Haematology", priority: "normal", results: [], status: "pending", notes: "Sample pending investigation" })
      stats.testReports++
      await AppointmentModel.create({ patientId: p._id, patientName: p.name, patientPhone: p.phone, facilityId: p.facilityId, doctorId: doc._id, doctorName: doc.name, dateTime: new Date(dayAt(2).getTime() + 10 * 3600000), duration: 20, status: "scheduled", priority: p.priority || 3, type: "followup", reason: "Follow-up review" })
      stats.appointments++
    }

    // Shifts roster (yesterday completed, today in-progress, next days scheduled)
    const shiftUsers: any[] = await UserModel.find({ facilityId: { $in: [...hospitalFacilityIds, "FAC-HOSP-001"] }, role: { $in: ["doctor", "admin"] } }).lean()
    const shiftDefs = [
      { offset: -1, startTime: "08:00", endTime: "20:00", status: "completed" as const, notes: "Day duty — handover completed" },
      { offset: 0, startTime: "08:00", endTime: "20:00", status: "in_progress" as const, notes: "Day duty (Sample shift)" },
      { offset: 0, startTime: "20:00", endTime: "08:00", status: "scheduled" as const, notes: "Night duty (Sample shift)" },
      { offset: 1, startTime: "08:00", endTime: "20:00", status: "scheduled" as const, notes: "Day duty (Sample shift)" },
      { offset: 2, startTime: "09:00", endTime: "17:00", status: "scheduled" as const, notes: "OPD duty (Sample shift)" },
    ]
    for (const u of shiftUsers) {
      const wardForUser: any = await WardModel.findOne({ facilityId: u.facilityId }).lean()
      for (const s of shiftDefs) {
        const date = dayAt(s.offset)
        if (await ShiftModel.exists({ doctorId: u._id, date, startTime: s.startTime })) continue
        await ShiftModel.create({ doctorId: u._id, doctorName: u.name, wardId: wardForUser?._id, ward: wardForUser?.name, date, startTime: s.startTime, endTime: s.endTime, breakStart: s.startTime === "08:00" ? "13:00" : undefined, breakEnd: s.startTime === "08:00" ? "13:30" : undefined, status: s.status, notes: s.notes })
        stats.shifts++
      }
    }

    // Case event chains + per-field audits for every seeded case
    const casesAll: any[] = await CaseFileModel.find({ facilityId: { $in: [...allFidsForCases, "CLIN-001", "FAC-CLINIC-001"] } }).lean()
    for (const c of casesAll) {
      const actor = { id: String(c.doctorId), name: c.doctorName, role: "doctor" }
      if ((await CaseEventModel.countDocuments({ caseFileId: c._id })) === 0) {
        await appendCaseEvent({ caseFileId: c._id, patientId: c.patientId, type: "case.created", actor, facilityId: c.facilityId, payload: { diagnosis: c.diagnosis, facility: c.facilityName } })
        await appendCaseEvent({ caseFileId: c._id, patientId: c.patientId, type: "case.section_updated", actor, facilityId: c.facilityId, payload: { section: "vitals", summary: "Vitals recorded at admission" } })
        await appendCaseEvent({ caseFileId: c._id, patientId: c.patientId, type: "case.section_updated", actor, facilityId: c.facilityId, payload: { section: "notes", summary: "Initial clinical assessment documented" } })
        stats.caseEvents += 3
      }
      for (const field of ["diagnosis", "vitals", "notes", "allergies", "status"] as const) {
        const val = (c as any)[field]
        const res: any = await CaseFieldAuditModel.updateOne(
          { caseFileId: c._id, field },
          { $setOnInsert: { caseFileId: c._id, patientId: c.patientId, field, currentValue: val, currentRevision: 1, history: [{ value: val, changedBy: String(c.doctorId), changedByName: c.doctorName, changedAt: new Date(), reason: "Initial assessment", revision: 1 }] } },
          { upsert: true }
        )
        if (res.upsertedCount) stats.caseEvents++
      }
    }
  } catch (err) {
    console.error("[seed] extras section failed (core sample data still seeded):", err)
  }

  // ── 5. Create Realistic Notifications ───────────────────────────────────
  const adminUsers = await UserModel.find({ role: "admin" }).limit(4)
  const notificationTemplates = [
    { type: "system" as const, title: "System initialised", message: "Realistic mock dataset loaded across 4 hospitals. All sample data is fictional.", priority: "medium" as const },
    { type: "bed_allocation" as const, title: "ICU bed allocated", message: "ICU bed assigned to critical patient. Ventilator on standby.", priority: "high" as const },
    { type: "appointment" as const, title: "Emergency appointment scheduled", message: "New emergency case registered. Doctor notified.", priority: "high" as const },
    { type: "test_report" as const, title: "Urgent lab results ready", message: "Cardiac biomarkers and ECG results available for review.", priority: "urgent" as const },
    { type: "prescription" as const, title: "Prescription sent to pharmacy", message: "New prescription dispatched. Awaiting pharmacist confirmation.", priority: "medium" as const },
    { type: "transfer" as const, title: "Patient transfer request", message: "Inter-hospital transfer request initiated. Awaiting admin approval.", priority: "high" as const },
    { type: "missed_appointment" as const, title: "Follow-up missed", message: "Patient missed scheduled follow-up. Rescheduling required.", priority: "medium" as const },
    { type: "shift_change" as const, title: "Night shift starting", message: "Incoming shift: Night duty 8PM-8AM. Handover notes updated.", priority: "low" as const },
  ]

  for (const admin of adminUsers) {
    for (const n of notificationTemplates) {
      await NotificationModel.create({
        userId: admin._id,
        ...n,
        read: false,
      })
      stats.notifications++
    }
  }

  console.log("[seed] Done:", JSON.stringify(stats))
  return {
    success: true,
    message: "Realistic mock dataset seeded across 4 hospitals",
    stats,
    mpins: {
      superadmin: "999999",
      labTechnician: { name: "Ravi Menon (CityCare Diagnostics Lab)", mpin: "7001" },
      clinicDoctor: { name: "Dr. Meera Iyer (GreenCross Clinic)", mpin: "6001" },
      hospitals: [
        { name: HOSPITALS[0].name, admin: "100100", receptionist: "333001", pharmacist: "444001", hr: "555001", doctors: H1_DOCTORS.map((d) => ({ name: d.name, mpin: d.mpin, specialization: d.specialization })) },
        { name: HOSPITALS[1].name, admin: "200100", receptionist: "333101", pharmacist: "444101", hr: "555101", doctors: H2_DOCTORS.map((d) => ({ name: d.name, mpin: d.mpin, specialization: d.specialization })) },
        { name: HOSPITALS[2].name, admin: "300100", receptionist: "333201", pharmacist: "444201", hr: "555201", doctors: H3_DOCTORS.map((d) => ({ name: d.name, mpin: d.mpin, specialization: d.specialization })) },
        { name: HOSPITALS[3].name, admin: "400100", receptionist: "333301", pharmacist: "444301", doctors: H4_DOCTORS.map((d) => ({ name: d.name, mpin: d.mpin, specialization: d.specialization })) },
      ],
    },
  }
}
