"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { PageHead, Empty, PriorityBadge } from "@/components/common"
import { PageSkeleton } from "@/components/page-skeleton";
import { RefreshCw, Users, Stethoscope, Pill, ClipboardList } from "lucide-react"

const STATUS_BADGE: Record<string, string> = {
  active: "mc-badge mc-badge-blue",
  completed: "mc-badge mc-badge-green",
  followup: "mc-badge mc-badge-amber",
  closed: "mc-badge mc-badge-gray",
  pending: "mc-badge mc-badge-amber",
  cancelled: "mc-badge mc-badge-gray",
  in_progress: "mc-badge mc-badge-blue",
}

export default function DoctorWorkflowPage() {
  const [cases, setCases] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [prescriptions, setPrescriptions] = useState<any[]>([])
  const [testReports, setTestReports] = useState<any[]>([])
  const [selectedPatient, setSelectedPatient] = useState<any>(null)
  const [activeTab, setActiveTab] = useState<"cases" | "prescriptions" | "tests">("cases")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    const [casesRes, patientsRes, prescriptionsRes, testReportsRes] = await Promise.all([
      fetch("/api/cases?limit=200"),
      fetch("/api/patients?limit=200"),
      fetch("/api/prescriptions?limit=200"),
      fetch("/api/test-reports?limit=200"),
    ])
    setCases((await casesRes.json()).cases || [])
    setPatients((await patientsRes.json()).patients || [])
    setPrescriptions((await prescriptionsRes.json()).prescriptions || [])
    setTestReports((await testReportsRes.json()).testReports || [])
    setLoading(false)
  }

  const matchPid = (pid: any, patientId: string) => pid === patientId || pid?._id === patientId
  const getPatientCases = (patientId: string) => cases.filter((c: any) => matchPid(c.patientId, patientId))
  const getPatientPrescriptions = (patientId: string) => prescriptions.filter((p: any) => matchPid(p.patientId, patientId))
  const getPatientTests = (patientId: string) => testReports.filter((t: any) => matchPid(t.patientId, patientId))

  if (loading) {
    return <PageSkeleton stats={false} />;
  }

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Doctor Workflow"
        sub="Pick a patient on the left, review their records on the right"
        actions={
          <button onClick={fetchData} className="mc-btn mc-btn-gray">
            <RefreshCw size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Refresh
          </button>
        }
      />

      <div className="mc-grid-2" style={{ gridTemplateColumns: "minmax(280px, 1fr) 2fr" }}>
        <section className="mc-card">
          <div className="mc-card-head">
            <h2>Patients ({patients.length})</h2>
          </div>
          <div style={{ maxHeight: 620, overflowY: "auto" }}>
            {patients.length === 0 ? (
              <Empty text="No patients" icon={<Users size={40} aria-hidden="true" />} />
            ) : (
              patients.map((patient: any) => (
                <div
                  key={patient._id}
                  onClick={() => setSelectedPatient(patient)}
                  className="mc-clickable wf-row"
                  data-selected={selectedPatient?._id === patient._id}
                  style={{
                    padding: "14px 18px",
                    borderBottom: "1px solid #eef2f7",
                    backgroundColor: selectedPatient?._id === patient._id ? "#eff6ff" : "#EBEAF1",
                  }}
                >
                  <div className="mc-actions" style={{ justifyContent: "space-between" }}>
                    <strong className="wf-name">{patient.name}</strong>
                    <PriorityBadge level={patient.priority} />
                  </div>
                  <span className="mc-code">{patient.patientId}</span>
                  <p className="mc-sub" style={{ marginTop: 4 }}>{patient.condition}</p>
                  <p className="mc-sub" style={{ fontSize: "0.82rem" }}>
                    {getPatientCases(patient._id).length} cases · {getPatientPrescriptions(patient._id).length} Rx · {" "}
                    {getPatientTests(patient._id).length} tests
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="mc-card">
          <div className="mc-card-head">
            <div className="mc-actions" role="tablist" aria-label="Record type">
              {(["cases", "prescriptions", "tests"] as const).map((t) => (
                <button key={t} onClick={() => setActiveTab(t)} className={`mc-btn ${activeTab === t ? "mc-btn-primary" : "mc-btn-outline"}`} style={{ textTransform: "capitalize" }}>
                  {t === "cases" ? "Cases" : t === "prescriptions" ? "Prescriptions" : "Tests"}
                </button>
              ))}
            </div>
          </div>

          <div style={{ padding: 22, maxHeight: 570, overflowY: "auto" }}>
            {!selectedPatient ? (
              <Empty text="Select a patient" hint="Click anyone in the left list to see their records." icon={<Users size={40} aria-hidden="true" />} />
            ) : (
              <>
                <div className="mc-alert mc-alert-blue">
                  <strong style={{ fontSize: "1.1rem" }}>{selectedPatient.name}</strong>{" "}
                  <span className="mc-code">{selectedPatient.patientId}</span>
                  <br />
                  Age {selectedPatient.age} · {selectedPatient.gender} · {selectedPatient.condition}
                  <div className="mc-actions" style={{ marginTop: 12 }}>
                    <Link href={`/doctor/cases?patientId=${selectedPatient._id}`} className="mc-btn mc-btn-primary" style={{ minHeight: 38, fontSize: "0.88rem" }}>
                      + Case
                    </Link>
                    <Link href={`/doctor/prescriptions?patientId=${selectedPatient._id}`} className="mc-btn mc-btn-green" style={{ minHeight: 38, fontSize: "0.88rem" }}>
                      + Prescription
                    </Link>
                    <Link href={`/doctor/test-reports?patientId=${selectedPatient._id}`} className="mc-btn mc-btn-amber" style={{ minHeight: 38, fontSize: "0.88rem" }}>
                      + Test
                    </Link>
                  </div>
                </div>

                {activeTab === "cases" && <RecordList items={getPatientCases(selectedPatient._id)} empty="No case files yet" render={(c: any) => <CaseCard c={c} />} />}
                {activeTab === "prescriptions" && (
                  <RecordList items={getPatientPrescriptions(selectedPatient._id)} empty="No prescriptions yet" render={(p: any) => <RxCard p={p} />} />
                )}
                {activeTab === "tests" && <RecordList items={getPatientTests(selectedPatient._id)} empty="No test reports yet" render={(t: any) => <TestCard t={t} />} />}
              </>
            )}
          </div>
        </section>
      </div>

      <div className="mc-actions">
        <Link href="/doctor/cases" className="mc-btn mc-btn-primary">
          Case Files
        </Link>
        <Link href="/doctor/prescriptions" className="mc-btn mc-btn-green">
          Prescriptions
        </Link>
        <Link href="/doctor/test-reports" className="mc-btn mc-btn-amber">
          Test Reports
        </Link>
      </div>
    </div>
  )
}

function RecordList({ items, empty, render }: { items: any[]; empty: string; render: (x: any) => React.ReactNode }) {
  if (items.length === 0) {
    const icon = empty.toLowerCase().includes("prescription") ? <Pill size={40} aria-hidden="true" /> : empty.toLowerCase().includes("test") ? <ClipboardList size={40} aria-hidden="true" /> : <Stethoscope size={40} aria-hidden="true" />
    return <Empty text={empty} icon={icon} />
  }
  return (
    <div className="mc-stack">
      {items.map((x: any) => (
        <div key={x._id} className="mc-card mc-card-pad">
          {render(x)}
        </div>
      ))}
    </div>
  )
}

function CaseCard({ c }: { c: any }) {
  return (
    <>
      <div className="mc-actions" style={{ justifyContent: "space-between", marginBottom: 8 }}>
        <strong style={{ fontSize: "1.05rem" }}>{c.diagnosis}</strong>
        <span className={STATUS_BADGE[c.status] ?? "mc-badge mc-badge-gray"}>{c.status}</span>
      </div>
      <p className="mc-sub"><strong>Symptoms:</strong> {c.symptoms?.join(", ") || "—"}</p>
      {c.allergies && (
        <p className="wf-allergy" style={{ color: "#b91c1c" }}>
          <strong>⚠️ Allergies:</strong> {c.allergies}
        </p>
      )}
      <p className="mc-sub"><strong>Notes:</strong> {c.notes || "—"}</p>
      <p className="mc-sub" style={{ fontSize: "0.82rem" }}>Created {new Date(c.createdAt).toLocaleDateString()}</p>
    </>
  )
}

function RxCard({ p }: { p: any }) {
  return (
    <>
      <div className="mc-actions" style={{ justifyContent: "space-between", marginBottom: 8 }}>
        <strong>Prescription #{p._id.slice(-6)}</strong>
        <span className={STATUS_BADGE[p.status] ?? "mc-badge mc-badge-gray"}>{p.status}</span>
      </div>
      <div className="mc-table-wrap">
        <table className="mc-table">
          <thead>
            <tr>
              <th>Medicine</th>
              <th>Dosage</th>
              <th>Frequency</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            {p.medications?.map((m: any, i: number) => (
              <tr key={i}>
                <td style={{ fontWeight: 600 }}>{m.name}</td>
                <td>{m.dosage}</td>
                <td>{m.frequency}</td>
                <td>{m.duration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {p.notes && (
        <p className="mc-sub" style={{ marginTop: 8 }}>
          <strong>Notes:</strong> {p.notes}
        </p>
      )}
    </>
  )
}

function TestCard({ t }: { t: any }) {
  const results =
    Array.isArray(t.results) && t.results.length > 0
      ? t.results.map((r: any) => `${r.parameter}: ${r.value}${r.unit ? " " + r.unit : ""}${r.referenceRange ? ` (ref ${r.referenceRange})` : ""}`).join(" · ")
      : "Pending"
  return (
    <>
      <div className="mc-actions" style={{ justifyContent: "space-between", marginBottom: 8 }}>
        <strong style={{ fontSize: "1.05rem" }}>{t.testName}</strong>
        <span className={STATUS_BADGE[t.status] ?? "mc-badge mc-badge-gray"}>{t.status}</span>
      </div>
      <p className="mc-sub"><strong>Type:</strong> {t.testType}</p>
      <p className="mc-sub"><strong>Results:</strong> {results}</p>
      {t.notes && (
        <p className="mc-sub">
          <strong>Notes:</strong> {t.notes}
        </p>
      )}
    </>
  )
}
