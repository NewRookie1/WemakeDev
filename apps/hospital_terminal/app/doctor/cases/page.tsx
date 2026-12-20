"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { PageHead, Empty, Field, PriorityBadge } from "@/components/common"
import { TableSkeleton } from "@/components/page-skeleton";
import OverviewTab from "./_tabs/OverviewTab"
import { notify } from "@/lib/alert"
import { Search, RefreshCw, Plus, Printer, Save, Users, Sunrise, Sun, Moon } from "lucide-react"

interface Patient {
  _id: string
  name: string
  patientId: string
  age?: number
  gender?: string
  bloodType?: string
  phone?: string
  address?: string
  condition?: string
  priority?: number
  assigned?: boolean
  notes?: string
  emergencyContact?: { name?: string; phone?: string; relationship?: string }
  createdAt?: string
}

interface Med {
  name: string
  dosage: string
  morning: boolean
  afternoon: boolean
  night: boolean
  mealOption: string
  customMeal: string
  duration: string
}

const EMPTY_MED: Med = { name: "", dosage: "", morning: true, afternoon: false, night: false, mealOption: "", customMeal: "", duration: "" }

const COMMON_MEDICATIONS = [
  "Paracetamol", "Ibuprofen", "Amoxicillin", "Metformin", "Omeprazole",
  "Amlodipine", "Metoprolol", "Lisinopril", "Atorvastatin", "Losartan",
  "Ranitidine", "Ciprofloxacin", "Azithromycin", "Cephalexin", "Doxycycline",
  "Prednisone", "Dexamethasone", "Pantoprazole", "Esomeprazole", "Aspirin",
]

const DOSAGE_OPTIONS = ["100mg", "200mg", "250mg", "325mg", "500mg", "650mg", "750mg", "1g"]
const DURATION_OPTIONS = ["3 days", "5 days", "7 days", "10 days", "14 days", "21 days", "1 month", "2 months", "3 months", "Ongoing"]
const MEAL_OPTIONS = ["After Meal", "Before Meal", "With Meal", "Empty Stomach", "As Directed"]

const STATUS_BADGE: Record<string, string> = {
  active: "mc-badge mc-badge-green",
  followup: "mc-badge mc-badge-amber",
  closed: "mc-badge mc-badge-gray",
}

const RX_BADGE: Record<string, string> = {
  active: "mc-badge mc-badge-blue",
  completed: "mc-badge mc-badge-green",
  cancelled: "mc-badge mc-badge-red",
}

const TEST_BADGE: Record<string, string> = {
  pending: "mc-badge mc-badge-amber",
  in_progress: "mc-badge mc-badge-blue",
  completed: "mc-badge mc-badge-green",
  cancelled: "mc-badge mc-badge-gray",
}

type Tab = "overview" | "cases" | "rx" | "labs"

// Phase C: non-default tabs lazy-load so the initial client bundle stays lean.
// Overview (default) stays static; Visits/Rx/Labs load on demand.
const VisitsTab = dynamic(() => import("./_tabs/VisitsTab"), {
  ssr: false,
  loading: () => <TableSkeleton rows={4} />,
})
const PrescriptionsTab = dynamic(() => import("./_tabs/PrescriptionsTab"), {
  ssr: false,
  loading: () => <TableSkeleton rows={4} />,
})
const LabsTab = dynamic(() => import("./_tabs/LabsTab"), {
  ssr: false,
  loading: () => <TableSkeleton rows={4} />,
})

function idOf(ref: any): string {
  if (!ref) return ""
  if (typeof ref === "string") return ref
  if (typeof ref === "object") return String(ref._id || ref.id || "")
  return ""
}

function fmtDate(d?: string) {
  if (!d) return "—"
  try {
    return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
  } catch {
    return "—"
  }
}

function fmtDateTime(d?: string) {
  if (!d) return "—"
  try {
    return new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
  } catch {
    return "—"
  }
}

export default function CaseFilesPage() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [cases, setCases] = useState<any[]>([])
  const [prescriptions, setPrescriptions] = useState<any[]>([])
  const [testReports, setTestReports] = useState<any[]>([])
  const [facilities, setFacilities] = useState<{ facilityId: string; name: string; type?: string }[]>([])
  const [loading, setLoading] = useState(true)
  // Own role for UI gating (API routes remain the real enforcers).
  const [myRole, setMyRole] = useState<string>("")

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((s) => setMyRole(s?.user?.role || ""))
      .catch(() => setMyRole(""))
  }, [])

  const canWriteFull = myRole === "admin" || myRole === "doctor" || myRole === "lab_technician"
  const canWriteGeneralInfo = canWriteFull || myRole === "receptionist"

  const [search, setSearch] = useState("")
  const [listFilter, setListFilter] = useState<"all" | "has" | "none">("all")
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null)
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>("overview")
  const [historyFilter, setHistoryFilter] = useState<"all" | "visit" | "rx" | "lab">("all")

  // new-case form state (preserved)
  const [showForm, setShowForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Patient[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  const [expandedMed, setExpandedMed] = useState<number | null>(0)
  const [form, setForm] = useState({
    diagnosis: "",
    symptoms: "",
    notes: "",
    allergies: "",
    status: "active",
    facilityId: "",
    facilityName: "",
    genAge: "",
    genHeightCm: "",
    genWeightKg: "",
    medications: [{ ...EMPTY_MED }],
  })

  // ---- printable case-file options (doctor picks sections + source hospitals) ----
  const [showPrintOptions, setShowPrintOptions] = useState(false)
  const [printSections, setPrintSections] = useState({
    patient: true,
    vitals: true,
    visits: true,
    prescriptions: true,
    labs: true,
    notes: true,
  })
  const [printFacilityIds, setPrintFacilityIds] = useState<string[] | null>(null) // null = all
  const [printIncludeUnknown, setPrintIncludeUnknown] = useState(true)
  const [printCaseIds, setPrintCaseIds] = useState<string[] | null>(null)
  const [printRxIds, setPrintRxIds] = useState<string[] | null>(null)
  const [printTestIds, setPrintTestIds] = useState<string[] | null>(null)

  useEffect(() => {
    fetchAll()
  }, [])

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setShowDropdown(false)
    }
    document.addEventListener("mousedown", h)
    return () => document.removeEventListener("mousedown", h)
  }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [pRes, cRes, rxRes, tRes, fRes] = await Promise.all([
        fetch("/api/patients?limit=200").then((r) => r.json()).catch(() => ({})),
        fetch("/api/cases?limit=200").then((r) => r.json()).catch(() => ({})),
        fetch("/api/prescriptions?limit=200").then((r) => r.json()).catch(() => ({})),
        fetch("/api/test-reports?limit=200").then((r) => r.json()).catch(() => ({})),
        fetch("/api/facilities?limit=200").then((r) => r.json()).catch(() => ({})),
      ])
      const plist: Patient[] = pRes.patients || []
      setPatients(plist)
      setCases(cRes.cases || [])
      setPrescriptions(rxRes.prescriptions || [])
      setTestReports(tRes.testReports || tRes.reports || [])
      setFacilities(fRes.facilities || [])
      if (!selectedPatientId && plist.length > 0) {
        setSelectedPatientId(plist[0]._id)
      }
    } finally {
      setLoading(false)
    }
  }

  // ---- grouping ----
  const caseCountByPatient = useMemo(() => {
    const m = new Map<string, number>()
    for (const c of cases) {
      const k = idOf(c.patientId)
      if (k) m.set(k, (m.get(k) || 0) + 1)
    }
    for (const rx of prescriptions) {
      const k = idOf(rx.patientId)
      if (k && !m.has(k)) m.set(k, 0)
    }
    return m
  }, [cases, prescriptions])

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase()
    let list = patients
    if (q) {
      list = list.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.patientId?.toLowerCase().includes(q) ||
          p.phone?.toLowerCase().includes(q)
      )
    }
    if (listFilter === "has") list = list.filter((p) => (caseCountByPatient.get(p._id) || 0) > 0)
    if (listFilter === "none") list = list.filter((p) => (caseCountByPatient.get(p._id) || 0) === 0)
    return [...list].sort((a, b) => a.name.localeCompare(b.name))
  }, [patients, search, listFilter, caseCountByPatient])

  const activePatient: Patient | null = useMemo(
    () => patients.find((p) => p._id === selectedPatientId) || null,
    [patients, selectedPatientId]
  )

  const pCases = useMemo(() => {
    if (!activePatient) return []
    return cases
      .filter((c) => idOf(c.patientId) === activePatient._id || c.patientName === activePatient.name)
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
  }, [cases, activePatient])

  const pRx = useMemo(() => {
    if (!activePatient) return []
    return prescriptions
      .filter((r) => idOf(r.patientId) === activePatient._id || r.patientName === activePatient.name)
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
  }, [prescriptions, activePatient])

  const pTests = useMemo(() => {
    if (!activePatient) return []
    return testReports
      .filter((t) => idOf(t.patientId) === activePatient._id || t.patientName === activePatient.name)
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
  }, [testReports, activePatient])

  const activeCase = useMemo(() => {
    if (pCases.length === 0) return null
    return pCases.find((c) => c._id === selectedCaseId) || pCases[0]
  }, [pCases, selectedCaseId])

  // ---- facility helpers (multi-hospital / multi-clinic records) ----
  const facilityMap = useMemo(() => {
    const m = new Map<string, string>()
    for (const f of facilities) {
      if (f.facilityId) m.set(String(f.facilityId), f.name || String(f.facilityId))
    }
    // Records may carry a fresher name than the registry — prefer it.
    for (const r of [...cases, ...prescriptions, ...testReports] as any[]) {
      const id = r?.facilityId ? String(r.facilityId) : ""
      const nm = r?.facilityName ? String(r.facilityName) : ""
      if (id && nm && (m.get(id) === id || !m.get(id))) m.set(id, nm)
      if (id && !m.get(id)) m.set(id, id)
    }
    return m
  }, [facilities, cases, prescriptions, testReports])

  const facilityIdOf = (r: any): string => (r?.facilityId ? String(r.facilityId) : "")

  const facilityNameOf = (r: any): string => {
    if (r?.facilityName) return String(r.facilityName)
    const id = facilityIdOf(r)
    if (id && facilityMap.get(id)) return facilityMap.get(id) as string
    if (id) return id
    return "Unknown facility"
  }

  // Actual hospital where the patient was last diagnosed (latest case wins,
  // then latest prescription / test). Falls back to Swasthara for legacy data.
  const lastDiagnosed: { name: string; id: string; date?: any; doctor?: any } = useMemo(() => {
    if (pCases.length > 0) {
      const c = pCases[0]
      return { name: facilityNameOf(c), id: facilityIdOf(c), date: c.createdAt, doctor: c.doctorName }
    }
    if (pRx.length > 0) {
      const r = pRx[0]
      return { name: facilityNameOf(r), id: facilityIdOf(r), date: r.createdAt, doctor: r.doctorName }
    }
    if (pTests.length > 0) {
      const t = pTests[0]
      return { name: facilityNameOf(t), id: facilityIdOf(t), date: t.reportDate || t.createdAt, doctor: t.doctorName }
    }
    return { name: "Swasthara Hospital", id: "FAC-HOSP-001", date: undefined, doctor: undefined }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pCases, pRx, pTests, facilityMap])

  // Distinct source hospitals for this patient (for the print filter).
  const patientFacilities = useMemo(() => {
    const m = new Map<string, { id: string; name: string; cases: number; rx: number; tests: number }>()
    const bump = (r: any, kind: "cases" | "rx" | "tests") => {
      const id = facilityIdOf(r)
      const key = id || "__unknown__"
      const cur = m.get(key) || { id, name: facilityNameOf(r), cases: 0, rx: 0, tests: 0 }
      cur[kind] += 1
      if (cur.name === "Unknown facility" && facilityNameOf(r) !== "Unknown facility") cur.name = facilityNameOf(r)
      m.set(key, cur)
    }
    for (const c of pCases) bump(c, "cases")
    for (const r of pRx) bump(r, "rx")
    for (const t of pTests) bump(t, "tests")
    return [...m.values()].sort((a, b) => a.name.localeCompare(b.name))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pCases, pRx, pTests, facilityMap])

  const openPrintOptions = () => {
    // Default to everything selected so one click still prints the full file.
    setPrintFacilityIds(patientFacilities.filter((f) => f.id).map((f) => f.id))
    setPrintIncludeUnknown(true)
    setPrintCaseIds(pCases.map((c: any) => String(c._id)))
    setPrintRxIds(pRx.map((r: any) => String(r._id)))
    setPrintTestIds(pTests.map((t: any) => String(t._id)))
    setPrintSections({ patient: true, vitals: true, visits: true, prescriptions: true, labs: true, notes: true })
    setShowPrintOptions(true)
  }

  const toggleInList = (list: string[] | null, id: string, allIds: string[], set: (v: string[] | null) => void) => {
    const cur = list ?? allIds
    set(cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id])
  }

  // Header preview for the print dialog (same rule as printRecord).
  const printHeaderPreview = useMemo(() => {
    const inScope = (r: any, ids: string[] | null) => {
      const fid = facilityIdOf(r)
      const facOk = fid ? (printFacilityIds === null || printFacilityIds.includes(fid)) : printIncludeUnknown
      if (!facOk) return false
      if (ids === null) return true
      return ids.includes(String(r._id))
    }
    const scopedCases = pCases.filter((c: any) => inScope(c, printCaseIds))
    if (scopedCases.length > 0) return facilityNameOf(scopedCases[0])
    const scopedRx = pRx.filter((r: any) => inScope(r, printRxIds))
    if (scopedRx.length > 0) return facilityNameOf(scopedRx[0])
    const scopedTests = pTests.filter((t: any) => inScope(t, printTestIds))
    if (scopedTests.length > 0) return facilityNameOf(scopedTests[0])
    return lastDiagnosed.name
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pCases, pRx, pTests, printFacilityIds, printIncludeUnknown, printCaseIds, printRxIds, printTestIds, facilityMap, lastDiagnosed])

  const selectPatient = (id: string) => {
    setSelectedPatientId(id)
    setSelectedCaseId(null)
    setHistoryFilter("all")
    setTab("overview")
  }

  // ---- new case form handlers (unchanged logic) ----
  const handleSearch = (query: string) => {
    setSearchQuery(query)
    if (query.length > 0) {
      const filtered = patients.filter(
        (p) => p.name.toLowerCase().includes(query.toLowerCase()) || p.patientId.toLowerCase().includes(query.toLowerCase())
      )
      setSearchResults(filtered.slice(0, 10))
      setShowDropdown(true)
    } else {
      setSearchResults([])
      setShowDropdown(false)
    }
  }

  const pickPatient = (patient: Patient) => {
    setSelectedPatient(patient)
    setSearchQuery(`${patient.name} (${patient.patientId})`)
    setShowDropdown(false)
    // Prefill the per-visit general-info snapshot from the patient record.
    setForm((f) => ({ ...f, genAge: patient.age !== undefined && patient.age !== null ? String(patient.age) : f.genAge }))
  }

  const addMedication = () => {
    setForm({ ...form, medications: [...form.medications, { ...EMPTY_MED }] })
    setExpandedMed(form.medications.length)
  }

  const updateMedication = (index: number, field: string, value: any) => {
    const newMeds = [...form.medications]
    newMeds[index] = { ...newMeds[index], [field]: value }
    setForm({ ...form, medications: newMeds })
  }

  const removeMedication = (index: number) => {
    if (form.medications.length > 1) {
      setForm({ ...form, medications: form.medications.filter((_, i) => i !== index) })
    }
  }

  const handleSubmit = async () => {
    if (!selectedPatient || !form.diagnosis) {
      await notify("Pick a patient and write the diagnosis first.")
      return
    }
    const formattedMedications = form.medications
      .filter((m) => m.name.trim() !== "")
      .map((m) => {
        const times = []
        if (m.morning) times.push("Morning")
        if (m.afternoon) times.push("Afternoon")
        if (m.night) times.push("Night")
        return {
          name: m.name,
          dosage: m.dosage,
          frequency: times.length > 0 ? times.join(", ") : "As needed",
          mealOption: m.mealOption || m.customMeal || "",
          duration: m.duration,
        }
      })

    const gen: any = {}
    if (String(form.genAge).trim() !== "") gen.age = Number(form.genAge)
    if (String(form.genHeightCm).trim() !== "") gen.heightCm = Number(form.genHeightCm)
    if (String(form.genWeightKg).trim() !== "") gen.weightKg = Number(form.genWeightKg)

    const caseRes = await fetch("/api/cases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patientId: selectedPatient._id,
        patientName: selectedPatient.name,
        ...form,
        facilityId: form.facilityId || undefined,
        facilityName: form.facilityId === "__other__" ? form.facilityName || undefined : undefined,
        generalInfo: Object.keys(gen).length > 0 ? gen : undefined,
        symptoms: form.symptoms.split(",").map((s) => s.trim()).filter(Boolean),
        medications: formattedMedications,
      }),
    })
    const caseData = await caseRes.json()

    // Duplicate detection: identical clinical content already on file.
    if (caseRes.status === 409 && caseData.duplicate) {
      const ex = caseData.existingCase
      await notify(
        `Possible duplicate: an identical case file already exists (${ex?.diagnosis || "same content"} · ${fmtDate(ex?.createdAt)}). It was NOT filed again.`
      )
      setShowForm(false)
      await fetchAll()
      setSelectedPatientId(selectedPatient._id)
      if (ex?._id) setSelectedCaseId(ex._id)
      setTab("cases")
      return
    }

    if (formattedMedications.length > 0) {
      await fetch("/api/prescriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseFileId: caseData.caseFile?._id,
          patientId: selectedPatient._id,
          patientName: selectedPatient.name,
          facilityId: form.facilityId && form.facilityId !== "__other__" ? form.facilityId : undefined,
          facilityName: form.facilityId === "__other__" ? form.facilityName || undefined : undefined,
          medications: formattedMedications,
          notes: `Prescribed with Case File - ${form.diagnosis}`,
          status: "active",
        }),
      })
    }

    setShowForm(false)
    setForm({ diagnosis: "", symptoms: "", notes: "", allergies: "", status: "active", facilityId: "", facilityName: "", genAge: "", genHeightCm: "", genWeightKg: "", medications: [{ ...EMPTY_MED }] })
    setSelectedPatient(null)
    setSearchQuery("")
    await fetchAll()
    // jump to that patient
    setSelectedPatientId(selectedPatient._id)
    setTab("cases")
  }

  // ---- independent section editing (one PATCH per section resource) ----
  type SectionKey = "diagnosis" | "symptoms" | "notes" | "allergies" | "generalInfo" | "vitals" | "status"
  const [editingSection, setEditingSection] = useState<SectionKey | null>(null)
  const [editValue, setEditValue] = useState("")
  const [editGeneral, setEditGeneral] = useState({ age: "", heightCm: "", weightKg: "" })
  const [editVitals, setEditVitals] = useState({ temperature: "", bloodPressure: "", heartRate: "", respiratoryRate: "", oxygenSaturation: "" })
  const [editStatus, setEditStatus] = useState("active")
  const [editReason, setEditReason] = useState("")
  const [savingSection, setSavingSection] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [historyData, setHistoryData] = useState<{ audit: any[]; events: any[]; verification: any } | null>(null)
  const [historyLoading, setHistoryLoading] = useState(false)

  const startEditSection = (section: SectionKey) => {
    if (!activeCase) return
    if (section === "generalInfo" ? !canWriteGeneralInfo : !canWriteFull) {
      notify("Your role cannot edit this section.")
      return
    }
    setShowHistory(false)
    setEditReason("")
    if (section === "vitals") {
      const v = activeCase.vitals || {}
      setEditVitals({
        temperature: v.temperature ?? "",
        bloodPressure: v.bloodPressure ?? "",
        heartRate: v.heartRate ?? "",
        respiratoryRate: v.respiratoryRate ?? "",
        oxygenSaturation: v.oxygenSaturation ?? "",
      })
    } else if (section === "status") {
      setEditStatus(activeCase.status || "active")
    } else if (section === "generalInfo") {
      const g = activeCase.generalInfo || {}
      setEditGeneral({
        age: g.age ?? "",
        heightCm: g.heightCm ?? "",
        weightKg: g.weightKg ?? "",
      })
    } else if (section === "symptoms" || section === "allergies") {
      const arr = activeCase[section]
      setEditValue(Array.isArray(arr) ? arr.join(", ") : String(arr || ""))
    } else {
      setEditValue(String(activeCase[section] ?? ""))
    }
    setEditingSection(section)
  }

  const saveSection = async () => {
    if (!activeCase || !editingSection) return
    setSavingSection(true)
    try {
      let payload: any = { expectedRevision: activeCase.revision, reason: editReason || undefined }
      if (editingSection === "diagnosis") payload = { ...payload, diagnosis: editValue }
      else if (editingSection === "notes") payload = { ...payload, notes: editValue }
      else if (editingSection === "symptoms" || editingSection === "allergies") {
        payload = { ...payload, value: editValue.split(",").map((s) => s.trim()).filter(Boolean) }
      } else if (editingSection === "vitals") {
        const v: any = {}
        if (String(editVitals.temperature).trim() !== "") v.temperature = Number(editVitals.temperature)
        if (String(editVitals.bloodPressure).trim() !== "") v.bloodPressure = String(editVitals.bloodPressure).trim()
        if (String(editVitals.heartRate).trim() !== "") v.heartRate = Number(editVitals.heartRate)
        if (String(editVitals.respiratoryRate).trim() !== "") v.respiratoryRate = Number(editVitals.respiratoryRate)
        if (String(editVitals.oxygenSaturation).trim() !== "") v.oxygenSaturation = Number(editVitals.oxygenSaturation)
        payload = { ...payload, vitals: v }
      } else if (editingSection === "status") {
        payload = { ...payload, status: editStatus }
      } else if (editingSection === "generalInfo") {
        const g: any = {}
        if (String(editGeneral.age).trim() !== "") g.age = Number(editGeneral.age)
        if (String(editGeneral.heightCm).trim() !== "") g.heightCm = Number(editGeneral.heightCm)
        if (String(editGeneral.weightKg).trim() !== "") g.weightKg = Number(editGeneral.weightKg)
        payload = { ...payload, generalInfo: g }
      }
      const res = await fetch(`/api/cases/${activeCase._id}/${editingSection}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        if (data.code === "STALE_REVISION") {
          await notify(`Someone else updated this file (now rev ${data.currentRevision}). Refreshing — please retry your edit.`)
          await fetchAll()
        } else {
          await notify(data.message || "Section update failed.")
        }
        return
      }
      if (data.possibleDuplicateOf) {
        await notify("Saved. Note: this edit made the content identical to another case on file.")
      }
      setEditingSection(null)
      setEditReason("")
      await fetchAll()
    } finally {
      setSavingSection(false)
    }
  }

  const loadHistory = async () => {
    if (!activeCase) return
    setShowHistory(true)
    setEditingSection(null)
    setHistoryLoading(true)
    try {
      const [aRes, eRes] = await Promise.all([
        fetch(`/api/cases/${activeCase._id}/audit`).then((r) => r.json()).catch(() => ({})),
        fetch(`/api/cases/${activeCase._id}/events?verify=1`).then((r) => r.json()).catch(() => ({})),
      ])
      setHistoryData({ audit: aRes.audit || [], events: eRes.events || [], verification: eRes.verification || null })
    } finally {
      setHistoryLoading(false)
    }
  }

  const fmtVal = (v: any): string => {
    if (v === null || v === undefined || v === "") return "—"
    if (Array.isArray(v)) return v.length ? v.join(", ") : "—"
    if (typeof v === "object") {
      const parts = Object.entries(v).filter(([, x]) => x !== null && x !== undefined && x !== "").map(([k, x]) => `${k}: ${x}`)
      return parts.length ? parts.join(" · ") : "—"
    }
    return String(v)
  }

  // ---- professional print ----
  const esc = (s: any) => String(s ?? "—").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

  const printRecord = () => {
    if (!activePatient) return
    const p = activePatient

    // Apply the doctor's print choices: source hospitals + individual records.
    const facAllowed = (r: any) => {
      const id = facilityIdOf(r)
      if (!id) return printIncludeUnknown
      if (printFacilityIds === null) return true
      return printFacilityIds.includes(id)
    }
    const fCases = pCases.filter(
      (c: any) => facAllowed(c) && (printCaseIds === null || printCaseIds.includes(String(c._id)))
    )
    const fRx = pRx.filter(
      (r: any) => facAllowed(r) && (printRxIds === null || printRxIds.includes(String(r._id)))
    )
    const fTests = pTests.filter(
      (t: any) => facAllowed(t) && (printTestIds === null || printTestIds.includes(String(t._id)))
    )
    const allMeds = fRx.flatMap((rx: any) =>
      (rx.medications || []).map((m: any) => ({
        ...m,
        _rxDate: rx.createdAt,
        _rxDoctor: rx.doctorName,
        _rxStatus: rx.status,
        _rxFacility: facilityNameOf(rx),
      }))
    )

    // Header hospital = where the patient was last diagnosed *within the
    // included records*, so filtered multi-hospital files stay truthful.
    const headerSource: any = fCases[0] || fRx[0] || fTests[0] || pCases[0] || lastDiagnosed
    const headerHospital: string = facilityNameOf(headerSource) || lastDiagnosed.name
    const headerDate = headerSource?.createdAt || headerSource?.reportDate || lastDiagnosed.date
    const headerDoctor = headerSource?.doctorName || lastDiagnosed.doctor
    const includedFacNames = [...new Set(
      [...fCases, ...fRx, ...fTests].map((r: any) => facilityNameOf(r))
    )].filter((n) => n && n !== "Unknown facility")

    const caseRows = fCases
      .map(
        (c: any, i: number) => `
        <tr>
          <td>${i + 1}</td>
          <td>${esc(fmtDate(c.createdAt))}<br/><span class="muted">${esc(c.doctorName || "")}</span></td>
          <td><strong>${esc(c.diagnosis)}</strong><br/><span class="muted">${esc((c.symptoms || []).join(", "))}</span></td>
          <td>${esc(facilityNameOf(c))}</td>
          <td>${esc(Array.isArray(c.allergies) ? c.allergies.join(", ") : c.allergies || "—")}</td>
          <td><span class="pill">${esc(c.status)}</span></td>
        </tr>`
      )
      .join("") || `<tr><td colspan="6" class="muted">No case files recorded for the selected hospitals.</td></tr>`

    const medRows = allMeds
      .map(
        (m: any, i: number) => `
        <tr>
          <td>${i + 1}</td>
          <td><strong>${esc(m.name)}</strong></td>
          <td>${esc(m.dosage)}</td>
          <td>${esc(m.frequency)}${m.mealOption ? `<br/><span class="muted">${esc(m.mealOption)}</span>` : ""}</td>
          <td>${esc(m.duration)}</td>
          <td>${esc(m._rxFacility || "")}<br/><span class="muted">${esc(fmtDate(m._rxDate))}</span></td>
        </tr>`
      )
      .join("") || `<tr><td colspan="6" class="muted">No prescriptions recorded for the selected hospitals.</td></tr>`

    const labRows = fTests
      .map(
        (t: any, i: number) => `
        <tr>
          <td>${i + 1}</td>
          <td><strong>${esc(t.testName)}</strong><br/><span class="muted">${esc(t.testType || t.category || "")}</span></td>
          <td>${esc(facilityNameOf(t))}</td>
          <td>${esc(t.priority || "normal")}</td>
          <td>${esc(t.status)}</td>
          <td>${esc((t.results || []).map((r: any) => `${r.parameter}: ${r.value}${r.unit ? " " + r.unit : ""}${r.referenceRange ? ` (Ref: ${r.referenceRange})` : ""}`).join("; ") || t.notes || "—")}</td>
          <td class="muted">${esc(fmtDate(t.reportDate || t.createdAt))}</td>
        </tr>`
      )
      .join("") || `<tr><td colspan="7" class="muted">No test reports recorded for the selected hospitals.</td></tr>`

    // Paper scans printed as-is (images inline, documents as references).
    // URLs are quote-stripped before embedding so a stored link can never
    // break out of the img src attribute.
    const safeUrl = (u: unknown) => String(u || "").replace(/["<>]/g, "")
    const isPrintImage = (a: any) => {
      const u = safeUrl(a?.url)
      const t = String(a?.type || "")
      return t.startsWith("image/") || u.startsWith("data:image/") || /\.(png|jpe?g|gif|webp|bmp)(\?|$)/i.test(u)
    }
    const scanBlocks = fTests
      .filter((t: any) => Array.isArray(t.attachments) && t.attachments.some((a: any) => a?.url))
      .map(
        (t: any) => `
        <div style="margin-top:14px;page-break-inside:avoid">
          <p style="font-weight:700;margin:0 0 6px">${esc(t.testName)} — scanned report as filed (${esc(fmtDate(t.reportDate || t.createdAt))})</p>
          ${(t.attachments || [])
            .filter((a: any) => a?.url)
            .map((a: any) =>
              isPrintImage(a)
                ? `<img src="${safeUrl(a.url)}" alt="${esc(a.name || "scan")}" style="max-width:100%;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:8px"/>`
                : `<p class="muted">Attached document: ${esc(a.name || "file")} — ${esc(safeUrl(a.url).startsWith("data:") ? "embedded in digital record; open digitally to view" : safeUrl(a.url))}</p>`
            )
            .join("")}
        </div>`
      )
      .join("")

    const vitals = activeCase?.vitals
    const generalInfo = activeCase?.generalInfo
    const hasGeneral = generalInfo && Object.values(generalInfo).some((x) => x !== null && x !== undefined && x !== "")
    const show = (k: keyof typeof printSections) => printSections[k]
    let secNo = 1
    const sec = (title: string) => `<h2>${secNo++} &mdash; ${title}</h2>`
    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>Case Summary - ${esc(p.name)} (${esc(p.patientId)})</title>
    <style>
      *{box-sizing:border-box} body{font-family:'Segoe UI',Arial,Helvetica,sans-serif;color:#0f172a;margin:0;padding:32px;background:#fff}
      .sheet{max-width:900px;margin:0 auto}
      .head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #0f172a;padding-bottom:16px;margin-bottom:20px}
      .brand h1{margin:0;font-size:26px;letter-spacing:-.02em}.brand p{margin:4px 0 0;color:#475569;font-size:13px}
      .eyebrow{font-size:12px;text-transform:uppercase;letter-spacing:.1em;color:#64748b;font-weight:700;margin:0 0 4px}
      .lastdx{margin:8px 0 0;font-size:13px;color:#334155;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px 12px}
      .meta{text-align:right;font-size:12px;color:#475569}.meta strong{color:#0f172a;font-size:14px}
      h2{font-size:15px;text-transform:uppercase;letter-spacing:.08em;color:#334155;border-bottom:1px solid #e2e8f0;padding-bottom:6px;margin:26px 0 12px}
      .grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px 24px;font-size:13.5px}
      .kv{padding:8px 0;border-bottom:1px dotted #e2e8f0}.kv span{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#64748b;margin-bottom:2px}
      table{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}
      th{background:#f1f5f9;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#475569;padding:9px 10px;border:1px solid #e2e8f0}
      td{padding:9px 10px;border:1px solid #e2e8f0;vertical-align:top}
      .muted{color:#64748b;font-size:12px}.pill{display:inline-block;background:#f1f5f9;border-radius:999px;padding:2px 10px;font-size:12px}
      .foot{margin-top:28px;display:flex;justify-content:space-between;gap:24px;font-size:12px;color:#475569}
      .sig{margin-top:48px;border-top:1px solid #0f172a;padding-top:6px;width:220px;text-align:center}
      @media print{body{padding:0}.sheet{max-width:100%} .noprint{display:none} @page{margin:14mm}}
    </style></head><body><div class="sheet">
      <div class="head">
        <div class="brand"><p class="eyebrow">Swasthara Hospital &bull; Patient Case Summary &bull; Confidential medical record</p><h1>${esc(headerHospital)}</h1><p>Last diagnosed at ${esc(headerHospital)}${headerDate ? ` &bull; ${esc(fmtDate(headerDate))}` : ""}${headerDoctor ? ` &bull; Dr. ${esc(headerDoctor)}` : ""}</p>${includedFacNames.length > 1 ? `<p class="muted">Includes records from: ${esc(includedFacNames.join(" · "))}</p>` : ""}</div>
        <div class="meta"><strong>${esc(p.name)}</strong><br/>ID: ${esc(p.patientId)}<br/>Generated: ${esc(new Date().toLocaleString("en-IN"))}</div>
      </div>

      ${show("patient") ? `${sec(`Patient details`)}
      <div class="grid">
        <div class="kv"><span>Full name</span>${esc(p.name)}</div>
        <div class="kv"><span>Patient ID</span>${esc(p.patientId)}</div>
        <div class="kv"><span>Age / Gender / Blood</span>${esc(p.age ?? "—")} / ${esc(p.gender ?? "—")} / ${esc(p.bloodType ?? "—")}</div>
        <div class="kv"><span>Phone</span>${esc(p.phone)}</div>
        <div class="kv"><span>Address</span>${esc(p.address)}</div>
        <div class="kv"><span>Condition / Priority</span>${esc(p.condition)} &nbsp;L${esc(p.priority ?? 4)}</div>
        <div class="kv"><span>Emergency contact</span>${esc(p.emergencyContact?.name)} &bull; ${esc(p.emergencyContact?.phone)} ${esc(p.emergencyContact?.relationship || "")}</div>
        <div class="kv"><span>Registered</span>${esc(fmtDate(p.createdAt))}</div>
        <div class="kv"><span>Record counts (included)</span>${fCases.length} visit(s) &bull; ${allMeds.length} medicine(s) &bull; ${fTests.length} test(s)</div>
      </div>` : ""}
      ${show("vitals") && (vitals || hasGeneral) ? `${sec(`Latest vitals & general info ${activeCase ? `(${esc(fmtDate(activeCase.createdAt))})` : ""}`)}<div class="grid">
        ${hasGeneral ? `<div class="kv"><span>Age</span>${esc(generalInfo.age ?? "—")}${generalInfo.age !== undefined && generalInfo.age !== null ? " yrs" : ""}</div>
        <div class="kv"><span>Height</span>${esc(generalInfo.heightCm ?? "—")}${generalInfo.heightCm ? " cm" : ""}</div>
        <div class="kv"><span>Weight / BMI</span>${esc(generalInfo.weightKg ?? "—")}${generalInfo.weightKg ? " kg" : ""}${generalInfo.bmi ? ` (BMI ${esc(generalInfo.bmi)})` : ""}</div>` : ""}
        <div class="kv"><span>Temperature</span>${esc(vitals?.temperature ?? "—")}</div>
        <div class="kv"><span>Blood pressure</span>${esc(vitals?.bloodPressure ?? "—")}</div>
        <div class="kv"><span>Heart rate</span>${esc(vitals?.heartRate ?? "—")}</div>
        <div class="kv"><span>SpO2 / Resp. rate</span>${esc(vitals?.oxygenSaturation ?? "—")} / ${esc(vitals?.respiratoryRate ?? "—")}</div>
      </div>` : ""}

      ${show("visits") ? `${sec(`Visits / Diagnoses (${fCases.length})`)}
      <table><thead><tr><th>#</th><th>Date / Doctor</th><th>Diagnosis / Symptoms</th><th>Hospital / Clinic</th><th>Allergies</th><th>Status</th></tr></thead><tbody>${caseRows}</tbody></table>` : ""}

      ${show("prescriptions") ? `${sec(`Prescriptions (${allMeds.length} medicines)`)}
      <table><thead><tr><th>#</th><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Hospital / Prescribed</th></tr></thead><tbody>${medRows}</tbody></table>` : ""}

      ${show("labs") ? `${sec(`Test reports (${fTests.length})`)}
      <table><thead><tr><th>#</th><th>Test</th><th>Hospital / Lab</th><th>Priority</th><th>Status</th><th>Result / Notes</th><th>Date</th></tr></thead><tbody>${labRows}</tbody></table>${scanBlocks}` : ""}

      ${show("notes") ? `<div class="foot">
        <div>Doctor notes: ${esc(activeCase?.notes || p.notes || "—")}</div>
        <div class="sig">Authorised signature &amp; seal</div>
      </div>` : `<div class="foot"><div></div><div class="sig">Authorised signature &amp; seal</div></div>`}
      <p class="muted" style="margin-top:18px">Generated by Swasthara System &bull; ${esc(fCases.length)} case(s), ${esc(fRx.length)} prescription(s), ${esc(fTests.length)} lab report(s)${includedFacNames.length > 0 ? ` from ${esc(includedFacNames.join(", "))}` : ""}. Verify with hospital records.</p>
      <div class="noprint" style="margin-top:16px"><button onclick="window.print()" style="padding:10px 22px;font-size:15px">Print / Save PDF</button></div>
    </div></body></html>`

    const w = window.open("", "_blank")
    if (w) {
      w.document.write(html)
      w.document.close()
      w.focus()
      setTimeout(() => w.print(), 400)
    }
  }

  return (
    <div className="mc-page mc-stack">
      <style>{`
        .cases-layout{display:grid;grid-template-columns:340px 1fr;gap:20px;align-items:start}
        .plist{max-height:640px;overflow-y:auto}
        .prow{padding:13px 16px;border-bottom:1px solid #eef2f7;cursor:pointer;background:#EBEAF1}
        .prow:hover{background:#f8fafc}
        .prow.on{background:#eff6ff;box-shadow:inset 3px 0 0 #2563eb}
        .avatar{width:40px;height:40px;border-radius:999px;background:#e0e7ff;color:#3730a3;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:1.05rem;flex-shrink:0}
        .tabs{display:flex;gap:8px;flex-wrap:wrap;border-bottom:2px solid #e2e8f0;padding-bottom:0}
        .tab{border:none;background:none;padding:12px 16px;font-weight:700;font-size:.95rem;color:#64748b;cursor:pointer;border-bottom:3px solid transparent;margin-bottom:-2px}
        .tab.on{color:#1d4ed8;border-bottom-color:#2563eb}
        .kvgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
        .sec-title{margin:0 0 10px;font-size:1rem;font-weight:800;color:#0f172a}
        .timeline{border-left:3px solid #e2e8f0;margin-left:8px;padding-left:18px;display:flex;flex-direction:column;gap:14px}
        .tcard{background:#EBEAF1;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px}
        .tcard.on{border-color:#2563eb;box-shadow:0 0 0 2px rgba(37,99,235,.15)}
        @media(max-width:1000px){.cases-layout{grid-template-columns:1fr}.plist{max-height:320px}.kvgrid{grid-template-columns:1fr 1fr}}
        @media(max-width:640px){.kvgrid{grid-template-columns:1fr}}
      `}</style>

      <PageHead
        title="Patient Case Records"
        sub={`${patients.length} patient(s) · ${cases.length} case(s) · ${prescriptions.length} prescription(s) · ${testReports.length} test report(s)`}
        actions={
          <>
            <button onClick={fetchAll} className="mc-btn mc-btn-outline"><RefreshCw size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Refresh</button>
            {canWriteFull && (
              <button onClick={() => setShowForm(!showForm)} className="mc-btn mc-btn-green">
                {showForm ? "Cancel" : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Plus size={18} aria-hidden="true" />New Case File</span>}
              </button>
            )}
            <button onClick={openPrintOptions} disabled={!activePatient} className="mc-btn mc-btn-primary">
              <Printer size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Print Record
            </button>
          </>
        }
      />

      {showForm && canWriteFull && (
        <section className="mc-card mc-card-pad">
          <h2 style={{ margin: "0 0 4px" }}>New case file</h2>
          <p className="mc-sub" style={{ marginBottom: 20 }}>1. Pick patient → 2. Write diagnosis → 3. Add medicines</p>

          <div style={{ position: "relative", marginBottom: 16 }} ref={searchRef}>
            <Field label="Patient *">
              <span style={{ position: "relative", display: "block" }}>
                <Search size={16} aria-hidden="true" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", opacity: .55 }} />
                <input
                  className="mc-input"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  onFocus={() => searchQuery && setShowDropdown(true)}
                  placeholder="Search patient by name or ID…"
                  style={{ paddingLeft: 34 }}
                />
              </span>
            </Field>
            {showDropdown && searchResults.length > 0 && (
              <div className="mc-card" style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 100, marginTop: 6, maxHeight: 280, overflowY: "auto" }}>
                {searchResults.map((patient) => (
                  <div key={patient._id} onClick={() => pickPatient(patient)} className="mc-clickable" style={{ padding: "12px 16px", borderBottom: "1px solid #eef2f7" }}>
                    <div style={{ fontWeight: 600 }}>{patient.name}</div>
                    <span className="mc-code">{patient.patientId}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mc-form-grid-2" style={{ marginBottom: 16 }}>
            <Field label="Diagnosis *">
              <input className="mc-input" value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} placeholder="e.g. Viral fever" />
            </Field>
            <Field label="Status">
              <select className="mc-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="followup">Follow-up</option>
                <option value="closed">Closed</option>
              </select>
            </Field>
          </div>

          <div style={{ marginBottom: 16 }}>
            <Field label="Symptoms (comma separated)">
              <input className="mc-input" value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })} placeholder="fever, cough, headache" />
            </Field>
          </div>

          <div className="mc-form-grid-2" style={{ marginBottom: 16 }}>
            <Field label="Allergies">
              <input className="mc-input" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} placeholder="e.g. Penicillin" />
            </Field>
            <Field label="Notes">
              <input className="mc-input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Additional notes" />
            </Field>
          </div>

          <div style={{ marginBottom: 16 }}>
            <span className="mc-label">General information (per-visit snapshot)</span>
            <div className="mc-form-grid-2" style={{ marginTop: 6 }}>
              <Field label="Age (years)">
                <input className="mc-input" value={form.genAge} onChange={(e) => setForm({ ...form, genAge: e.target.value })} placeholder="e.g. 34" inputMode="numeric" />
              </Field>
              <Field label="Height (cm)">
                <input className="mc-input" value={form.genHeightCm} onChange={(e) => setForm({ ...form, genHeightCm: e.target.value })} placeholder="e.g. 172" inputMode="decimal" />
              </Field>
            </div>
            <div style={{ marginTop: 10, maxWidth: "50%" }}>
              <Field label="Weight (kg)">
                <input className="mc-input" value={form.genWeightKg} onChange={(e) => setForm({ ...form, genWeightKg: e.target.value })} placeholder="e.g. 68" inputMode="decimal" />
              </Field>
            </div>
            <p className="mc-sub" style={{ marginTop: 4 }}>BMI is derived automatically when height + weight are present. Age is prefilled from the patient record.</p>
          </div>

          <div className="mc-form-grid-2" style={{ marginBottom: 16 }}>
            <Field label="Diagnosing hospital / clinic">
              <select className="mc-select" value={form.facilityId} onChange={(e) => setForm({ ...form, facilityId: e.target.value })}>
                <option value="">Current facility (auto)</option>
                {facilities.map((f) => (
                  <option key={f.facilityId} value={f.facilityId}>{f.name}{f.type ? ` · ${f.type}` : ""}</option>
                ))}
                <option value="__other__">Other — type name below</option>
              </select>
            </Field>
            {form.facilityId === "__other__" ? (
              <Field label="Other hospital / clinic name *">
                <input className="mc-input" value={form.facilityName} onChange={(e) => setForm({ ...form, facilityName: e.target.value })} placeholder="e.g. City Care Clinic" />
              </Field>
            ) : (
              <div className="mc-sub" style={{ alignSelf: "end", paddingBottom: 10 }}>
                Records from other hospitals stay attributed to that hospital in the file and in print.
              </div>
            )}
          </div>

          <section className="mc-card mc-card-pad" style={{ background: "#f0fdf4", borderColor: "#86efac" }}>
            <div className="mc-actions" style={{ justifyContent: "space-between", marginBottom: 14 }}>
              <h3 style={{ margin: 0, color: "#166534" }}>Medicines ({form.medications.filter((m) => m.name).length})</h3>
              <button onClick={addMedication} className="mc-btn mc-btn-green" style={{ minHeight: 38, fontSize: "0.88rem" }}>
                + Add Medicine
              </button>
            </div>

            {form.medications.map((med, index) => (
              <div key={index} className="mc-card" style={{ marginBottom: 10, overflow: "hidden" }}>
                <div onClick={() => setExpandedMed(expandedMed === index ? null : index)} className="mc-clickable" style={{ padding: "13px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", background: expandedMed === index ? "#f0fdf4" : "#EBEAF1" }}>
                  <strong style={{ color: "#166534" }}>
                    {med.name || `Medicine #${index + 1}`}
                  </strong>
                  <span className="mc-sub">
                    {[med.dosage, med.duration].filter(Boolean).join(" · ") || "tap to fill"} {expandedMed === index ? "▲" : "▼"}
                  </span>
                </div>

                {expandedMed === index && (
                  <div style={{ padding: 16, borderTop: "1px solid #d1fae5" }} className="mc-stack">
                    <div className="mc-form-grid-2">
                      <Field label="Medicine">
                        <select className="mc-select" value={med.name} onChange={(e) => updateMedication(index, "name", e.target.value)}>
                          <option value="">Select…</option>
                          {COMMON_MEDICATIONS.map((n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Dosage">
                        <select className="mc-select" value={med.dosage} onChange={(e) => updateMedication(index, "dosage", e.target.value)}>
                          <option value="">Select…</option>
                          {DOSAGE_OPTIONS.map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </Field>
                    </div>

                    <div>
                      <span className="mc-label">When to take</span>
                      <div className="mc-actions" style={{ marginTop: 6 }}>
                        {([["morning", "Morning", Sunrise], ["afternoon", "Afternoon", Sun], ["night", "Night", Moon]] as const).map(([key, label, Icon]) => (
                          <label key={key} className="mc-btn mc-btn-outline" style={{ cursor: "pointer", borderWidth: 2, borderColor: (med as any)[key] ? "#2563eb" : undefined, background: (med as any)[key] ? "#eff6ff" : undefined }}>
                            <input type="checkbox" checked={(med as any)[key]} onChange={(e) => updateMedication(index, key, e.target.checked)} style={{ width: 18, height: 18 }} />
                            <Icon size={14} aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 4 }} />{label}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="mc-form-grid-2">
                      <Field label="Meal instruction">
                        <select className="mc-select" value={med.mealOption} onChange={(e) => updateMedication(index, "mealOption", e.target.value)}>
                          <option value="">Select…</option>
                          {MEAL_OPTIONS.map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Duration">
                        <select className="mc-select" value={med.duration} onChange={(e) => updateMedication(index, "duration", e.target.value)}>
                          <option value="">Select…</option>
                          {DURATION_OPTIONS.map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </Field>
                    </div>

                    {form.medications.length > 1 && (
                      <div>
                        <button onClick={() => removeMedication(index)} className="mc-btn mc-btn-red" style={{ minHeight: 38, fontSize: "0.88rem" }}>
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </section>

          <div className="mc-actions" style={{ marginTop: 20 }}>
            <button onClick={handleSubmit} className="mc-btn mc-btn-green">
              <Save size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Save Case File & Prescription
            </button>
          </div>
        </section>
      )}

      {showPrintOptions && activePatient && (
        <section className="mc-card mc-card-pad" style={{ borderColor: "#93c5fd", background: "#eff6ff" }}>
          <div className="mc-actions" style={{ justifyContent: "space-between", marginBottom: 6 }}>
            <h2 style={{ margin: 0 }}>Print options — {activePatient.name}</h2>
            <button onClick={() => setShowPrintOptions(false)} className="mc-btn mc-btn-outline">Close</button>
          </div>
          <p className="mc-sub" style={{ marginTop: 0 }}>
            Header will show <strong>{printHeaderPreview}</strong>
            {" "}below Swasthara on the main header (last diagnosed hospital within the selected records).
          </p>

          <div className="mc-form-grid-2" style={{ marginTop: 12 }}>
            <div className="mc-card mc-card-pad" style={{ background: "#EBEAF1" }}>
              <p className="sec-title">1 · Which details to include</p>
              {([
                ["patient", "Patient details"],
                ["vitals", "Latest vitals & general info"],
                ["visits", `Visits / Diagnoses (${pCases.length})`],
                ["prescriptions", `Prescriptions (${pRx.length})`],
                ["labs", `Test reports (${pTests.length})`],
                ["notes", "Doctor notes + signature"],
              ] as const).map(([key, label]) => (
                <label key={key} className="mc-clickable" style={{ display: "flex", gap: 10, alignItems: "center", padding: "7px 0" }}>
                  <input type="checkbox" checked={printSections[key]} onChange={(e) => setPrintSections({ ...printSections, [key]: e.target.checked })} style={{ width: 18, height: 18 }} />
                  <span style={{ fontWeight: 600 }}>{label}</span>
                </label>
              ))}
            </div>
            <div className="mc-card mc-card-pad" style={{ background: "#EBEAF1" }}>
              <p className="sec-title">2 · From which hospitals</p>
              {patientFacilities.length === 0 && <p className="mc-sub">No records yet.</p>}
              {patientFacilities.filter((f) => f.id).map((f) => {
                const on = printFacilityIds === null ? true : printFacilityIds.includes(f.id)
                return (
                  <label key={f.id} className="mc-clickable" style={{ display: "flex", gap: 10, alignItems: "center", padding: "7px 0" }}>
                    <input type="checkbox" checked={on} onChange={() => {
                      const cur = printFacilityIds ?? patientFacilities.filter((x) => x.id).map((x) => x.id)
                      setPrintFacilityIds(on ? cur.filter((x) => x !== f.id) : [...cur, f.id])
                    }} style={{ width: 18, height: 18 }} />
                    <span style={{ fontWeight: 600 }}>{f.name}</span>
                    <span className="mc-sub">{f.cases} visit(s) · {f.rx} Rx · {f.tests} test(s)</span>
                  </label>
                )
              })}
              {patientFacilities.some((f) => !f.id) && (
                <label className="mc-clickable" style={{ display: "flex", gap: 10, alignItems: "center", padding: "7px 0" }}>
                  <input type="checkbox" checked={printIncludeUnknown} onChange={(e) => setPrintIncludeUnknown(e.target.checked)} style={{ width: 18, height: 18 }} />
                  <span style={{ fontWeight: 600 }}>Unknown facility</span>
                  <span className="mc-sub">records without hospital info</span>
                </label>
              )}
              <div className="mc-actions" style={{ marginTop: 8 }}>
                <button className="mc-btn mc-btn-outline" style={{ minHeight: 34 }} onClick={() => { setPrintFacilityIds(patientFacilities.filter((f) => f.id).map((f) => f.id)); setPrintIncludeUnknown(true) }}>Select all</button>
                <button className="mc-btn mc-btn-outline" style={{ minHeight: 34 }} onClick={() => { setPrintFacilityIds([]); setPrintIncludeUnknown(false) }}>Clear</button>
              </div>
            </div>
          </div>

          <div className="mc-card mc-card-pad" style={{ background: "#EBEAF1", marginTop: 12 }}>
            <p className="sec-title">3 · Pick individual records (optional)</p>
            <div className="mc-form-grid-2">
              <div>
                <p className="mc-kv-label">Visits</p>
                {pCases.length === 0 && <p className="mc-sub">—</p>}
                {pCases.map((c: any) => {
                  const id = String(c._id)
                  const on = printCaseIds === null ? true : printCaseIds.includes(id)
                  return (
                    <label key={id} className="mc-clickable" style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "5px 0" }}>
                      <input type="checkbox" checked={on} onChange={() => toggleInList(printCaseIds, id, pCases.map((x: any) => String(x._id)), setPrintCaseIds)} style={{ width: 17, height: 17, marginTop: 2 }} />
                      <span><strong>{c.diagnosis}</strong> <span className="mc-sub">· {fmtDate(c.createdAt)} · {facilityNameOf(c)}</span></span>
                    </label>
                  )
                })}
              </div>
              <div>
                <p className="mc-kv-label">Prescriptions</p>
                {pRx.length === 0 && <p className="mc-sub">—</p>}
                {pRx.map((r: any) => {
                  const id = String(r._id)
                  const on = printRxIds === null ? true : printRxIds.includes(id)
                  return (
                    <label key={id} className="mc-clickable" style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "5px 0" }}>
                      <input type="checkbox" checked={on} onChange={() => toggleInList(printRxIds, id, pRx.map((x: any) => String(x._id)), setPrintRxIds)} style={{ width: 17, height: 17, marginTop: 2 }} />
                      <span><strong>{(r.medications || []).length} medicine(s)</strong> <span className="mc-sub">· {fmtDate(r.createdAt)} · {facilityNameOf(r)}</span></span>
                    </label>
                  )
                })}
                <p className="mc-kv-label" style={{ marginTop: 10 }}>Tests</p>
                {pTests.length === 0 && <p className="mc-sub">—</p>}
                {pTests.map((t: any) => {
                  const id = String(t._id)
                  const on = printTestIds === null ? true : printTestIds.includes(id)
                  return (
                    <label key={id} className="mc-clickable" style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "5px 0" }}>
                      <input type="checkbox" checked={on} onChange={() => toggleInList(printTestIds, id, pTests.map((x: any) => String(x._id)), setPrintTestIds)} style={{ width: 17, height: 17, marginTop: 2 }} />
                      <span><strong>{t.testName}</strong> <span className="mc-sub">· {fmtDate(t.reportDate || t.createdAt)} · {facilityNameOf(t)}</span></span>
                    </label>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="mc-actions" style={{ marginTop: 14 }}>
            <button onClick={() => { setShowPrintOptions(false); printRecord() }} className="mc-btn mc-btn-primary"><Printer size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Generate / Print</button>
            <button onClick={() => setShowPrintOptions(false)} className="mc-btn mc-btn-outline">Cancel</button>
          </div>
        </section>
      )}

      {/* search + filter */}
      <div className="mc-toolbar">
        <span style={{ position: "relative", display: "block" }}>
          <Search size={16} aria-hidden="true" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", opacity: .55 }} />
          <input className="mc-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search every patient — name, ID, phone…" style={{ paddingLeft: 34 }} />
        </span>
        <select className="mc-select" value={listFilter} onChange={(e) => setListFilter(e.target.value as any)}>
          <option value="all">All patients</option>
          <option value="has">With case files</option>
          <option value="none">No case file yet</option>
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : (
        <div className="cases-layout">
          {/* LEFT: every patient */}
          <section className="mc-card">
            <div className="mc-card-head">
              <h2>All patients ({filteredPatients.length})</h2>
              <p>Select a patient to see full record</p>
            </div>
            <div className="plist">
              {filteredPatients.length === 0 ? (
                <Empty text="No patients found" hint="Try a different search or filter." icon={<Users size={40} aria-hidden="true" />} />
              ) : (
                filteredPatients.map((p) => {
                  const n = caseCountByPatient.get(p._id) || 0
                  const on = p._id === selectedPatientId
                  return (
                    <div key={p._id} onClick={() => selectPatient(p._id)} className={`prow ${on ? "on" : ""}`}>
                      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                        <div className="avatar">{p.name?.charAt(0)?.toUpperCase() || "?"}</div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                            <strong style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</strong>
                            {typeof p.priority === "number" && <PriorityBadge level={p.priority} />}
                          </div>
                          <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 4, flexWrap: "wrap" }}>
                            <span className="mc-code">{p.patientId}</span>
                            <span className="mc-sub" style={{ fontSize: ".82rem" }}>
                              {n > 0 ? `${n} visit${n > 1 ? "s" : ""}` : "no visits yet"}
                              {p.age ? ` · ${p.age}y` : ""}{p.gender ? ` · ${p.gender}` : ""}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </section>

          {/* RIGHT: full record */}
          <section className="mc-card">
            {!activePatient ? (
              <div style={{ padding: 40 }}><Empty text="Select a patient on the left" hint="Every patient is listed — even without a case file yet." icon={<Users size={40} aria-hidden="true" />} /></div>
            ) : (
              <>
                {/* sticky patient banner — name, age/sex, allergies, triage (tabs + print untouched) */}
                <div className="mc-card" style={{ position: "sticky", top: 0, zIndex: 20, padding: "10px 22px", borderRadius: 12 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                    <strong style={{ fontSize: "1rem" }}>{activePatient.name}</strong>
                    <span className="mc-code">{activePatient.patientId}</span>
                    <span className="mc-sub tnum" style={{ margin: 0 }}>{activePatient.age ?? "—"}y · {activePatient.gender ?? "—"}</span>
                    <span className="mc-sub" style={{ margin: 0 }}>
                      Allergies: {Array.isArray(activeCase?.allergies) ? (activeCase.allergies.join(", ") || "none") : (activeCase?.allergies || "none")}
                    </span>
                    {typeof activePatient.priority === "number" && <PriorityBadge level={activePatient.priority} showLabel />}
                  </div>
                </div>
                {/* patient header */}
                <div className="record-head" style={{ padding: "20px 22px", borderBottom: "1px solid #e2e8f0", background: "#f8fafc", borderRadius: "14px 14px 0 0" }}>
                  <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
                    <div className="avatar" style={{ width: 56, height: 56, fontSize: "1.5rem" }}>{activePatient.name?.charAt(0)?.toUpperCase()}</div>
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                        <h2 style={{ margin: 0, fontSize: "1.4rem" }}>{activePatient.name}</h2>
                        {typeof activePatient.priority === "number" && <PriorityBadge level={activePatient.priority} showLabel />}
                        {activePatient.assigned && <span className="mc-badge mc-badge-blue">Admitted</span>}
                      </div>
                      <p className="mc-sub" style={{ marginTop: 4 }}>
                        <span className="mc-code">{activePatient.patientId}</span>
                        {"  "}· {activePatient.age ?? "—"}y · {activePatient.gender ?? "—"}
                        {activePatient.bloodType ? ` · ${activePatient.bloodType}` : ""} · {activePatient.phone || "—"}
                      </p>
                      <p className="mc-sub" style={{ marginTop: 2 }}>
                        {activePatient.condition || "No condition noted"}{activePatient.address ? ` · ${activePatient.address}` : ""}
                        {activePatient.emergencyContact?.phone ? ` · ${activePatient.emergencyContact.name || "Emergency"} ${activePatient.emergencyContact.phone}` : ""}
                      </p>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={openPrintOptions} className="mc-btn mc-btn-primary"><Printer size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Print</button>
                    </div>
                  </div>
                  <p className="mc-sub" style={{ marginTop: 10 }}>
                    Last diagnosed at <strong style={{ color: "#0f172a" }}>{lastDiagnosed.name}</strong>
                    {lastDiagnosed.date ? ` · ${fmtDate(lastDiagnosed.date)}` : ""}
                    {lastDiagnosed.doctor ? ` · Dr. ${lastDiagnosed.doctor}` : ""}
                    {patientFacilities.length > 1 ? ` · file spans ${patientFacilities.length} hospitals` : ""}
                  </p>
                  {/* counts */}
                  <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
                    <span className="mc-badge mc-badge-gray">{pCases.length} visit(s)</span>
                    <span className="mc-badge mc-badge-blue">{pRx.flatMap((r: any) => r.medications || []).length} medicine(s)</span>
                    <span className="mc-badge mc-badge-amber">{pTests.length} test(s)</span>
                  </div>
                </div>

                {/* tabs */}
                <div style={{ padding: "0 22px" }}>
                  <div className="tabs">
                    {(["overview", "cases", "rx", "labs"] as Tab[]).map((t) => (
                      <button key={t} onClick={() => setTab(t)} className={`tab ${tab === t ? "on" : ""}`}>
                        {t === "overview" ? "Overview" : t === "cases" ? `Visits (${pCases.length})` : t === "rx" ? `Prescriptions (${pRx.length})` : `Tests (${pTests.length})`}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ padding: 22 }}>
                  {tab === "overview" && (
                    <OverviewTab
                      activePatient={activePatient}
                      activeCase={activeCase}
                      pCases={pCases}
                      pRx={pRx}
                      pTests={pTests}
                      facilityNameOf={facilityNameOf}
                      fmtDate={fmtDate}
                      historyFilter={historyFilter}
                      setHistoryFilter={setHistoryFilter}
                    />
                  )}

                  {tab === "cases" && (
                    <VisitsTab
                      pCases={pCases}
                      activeCase={activeCase}
                      setSelectedCaseId={setSelectedCaseId}
                      STATUS_BADGE={STATUS_BADGE}
                      fmtDate={fmtDate}
                      fmtDateTime={fmtDateTime}
                      canWriteFull={canWriteFull}
                      canWriteGeneralInfo={canWriteGeneralInfo}
                      startEditSection={startEditSection}
                      editingSection={editingSection}
                      setEditingSection={setEditingSection}
                      editVitals={editVitals}
                      setEditVitals={setEditVitals}
                      editGeneral={editGeneral}
                      setEditGeneral={setEditGeneral}
                      editStatus={editStatus}
                      setEditStatus={setEditStatus}
                      editValue={editValue}
                      setEditValue={setEditValue}
                      editReason={editReason}
                      setEditReason={setEditReason}
                      savingSection={savingSection}
                      saveSection={saveSection}
                      showHistory={showHistory}
                      setShowHistory={setShowHistory}
                      historyData={historyData}
                      historyLoading={historyLoading}
                      loadHistory={loadHistory}
                      fmtVal={fmtVal}
                      facilityNameOf={facilityNameOf}
                    />
                  )}

                  {tab === "rx" && (
                    <PrescriptionsTab
                      pRx={pRx}
                      RX_BADGE={RX_BADGE}
                      fmtDate={fmtDate}
                      facilityNameOf={facilityNameOf}
                    />
                  )}

                  {tab === "labs" && (
                    <LabsTab
                      pTests={pTests}
                      TEST_BADGE={TEST_BADGE}
                      fmtDate={fmtDate}
                      facilityNameOf={facilityNameOf}
                    />
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
