import mongoose from "mongoose"

export type TestStatus = "pending" | "in_progress" | "completed" | "cancelled"

export interface ITestReport extends mongoose.Document {
  caseFileId: {
    type: mongoose.Schema.Types.ObjectId
    ref: "CaseFile"
  }
  patientId: {
    type: mongoose.Schema.Types.ObjectId
    ref: "Patient"
  }
  patientName: string
  doctorId: {
    type: mongoose.Schema.Types.ObjectId
    ref: "User"
  }
  doctorName: string
  facilityId?: string
  facilityName?: string
  facilityType?: string
  testName: string
  testType?: string
  category: string
  priority?: string
  results?: {
    parameter: string
    value: string
    unit?: string
    referenceRange?: string
    status?: "normal" | "abnormal" | "critical"
  }[]
  status: TestStatus
  reportDate?: Date
  notes?: string
  attachments?: {
    name: string
    url: string
    type: string
  }[]
  createdAt: Date
  updatedAt: Date
}

const TestReportSchema = new mongoose.Schema<ITestReport>(
  {
    caseFileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CaseFile",
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    patientName: {
      type: String,
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    doctorName: {
      type: String,
      required: true,
    },
    facilityId: {
      type: String,
      index: true,
    },
    facilityName: {
      type: String,
    },
    facilityType: {
      type: String,
    },
    testName: {
      type: String,
      required: true,
    },
    testType: {
      type: String,
    },
    priority: {
      type: String,
      enum: ["normal", "high", "urgent"],
      default: "normal",
    },
    category: {
      type: String,
    },
    results: [
      {
        parameter: { type: String, required: true },
        value: { type: String, required: true },
        unit: String,
        referenceRange: String,
        status: {
          type: String,
          enum: ["normal", "abnormal", "critical"],
        },
      },
    ],
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "cancelled"],
      default: "pending",
    },
    reportDate: Date,
    notes: String,
    attachments: [
      {
        name: String,
        url: String,
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
)

TestReportSchema.index({ caseFileId: 1 })
TestReportSchema.index({ patientId: 1 })
TestReportSchema.index({ status: 1 })
// Phase C: filter/sort coverage (facility scoping; recency sort).
TestReportSchema.index({ createdAt: -1 })
TestReportSchema.index({ facilityId: 1, status: 1 })
TestReportSchema.index({ facilityId: 1, createdAt: -1 })

const TestReportModel =
  mongoose.models.TestReport ||
  mongoose.model<ITestReport>("TestReport", TestReportSchema)

export default TestReportModel
