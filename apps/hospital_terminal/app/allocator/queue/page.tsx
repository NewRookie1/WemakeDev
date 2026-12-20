"use client"

import { useState } from "react"
import Link from "next/link"
import { usePoller } from "@/lib/use-poller"
import { PageHead, Empty, PriorityBadge } from "@/components/common"
import { PageSkeleton } from "@/components/page-skeleton";
import { RefreshCw, Users, Bed } from "lucide-react"

export default function AllocatorQueuePage() {
  const [patients, setPatients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    try {
      const res = await fetch("/api/patients?limit=200")
      const data = res.ok ? await res.json() : { patients: [] }
      const list = (data.patients || [])
        .filter((p: any) => !p.assigned)
        .sort((a: any, b: any) => a.priority - b.priority)
      setPatients(list)
      setLoading(false)
      return { n: list.length, ids: list.map((p: any) => p._id).join(",") }
    } catch {
      // keep current state
    }
    setLoading(false)
    return undefined
  }

  // Phase C: shared poller — first tick runs on mount (immediate).
  usePoller(fetchData, { intervalMs: 5000 })

  if (loading) {
    return <PageSkeleton stats={false} />;
  }

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title="Patient Queue"
        sub={<>{patients.length} waiting · critical (<strong>L1</strong>) first</>}
        actions={
          <>
            <button onClick={fetchData} className="mc-btn mc-btn-gray">
              <RefreshCw size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Refresh
            </button>
            <Link href="/allocator/assign" className="mc-btn mc-btn-primary">
              <Bed size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Assign Beds →
            </Link>
          </>
        }
      />

      <section className="mc-card">
        <div className="mc-card-head">
          <h2>Waiting list</h2>
          <p>Sorted by urgency — tap Assign to place someone</p>
        </div>
        {patients.length === 0 ? (
          <Empty text="Queue is empty" hint="All patients have beds." icon={<Users size={40} aria-hidden="true" />} />
        ) : (
          <div style={{ maxHeight: 600, overflowY: "auto" }}>
            {patients.map((patient, i) => (
              <div
                key={patient._id}
                className="mc-actions"
                style={{ justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid #eef2f7" }}
              >
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <span style={{ fontSize: "1.25rem", fontWeight: 800, color: "#94a3b8", minWidth: 32 }}>#{i + 1}</span>
                  <div>
                    <strong style={{ fontSize: "1.05rem" }}>
                      {patient.name} <span className="mc-code">{patient.patientId}</span>
                    </strong>
                    <p className="mc-sub" style={{ marginTop: 2 }}>
                      {patient.condition} · Age {patient.age} · {patient.gender} · {patient.phone}
                    </p>
                  </div>
                </div>
                <PriorityBadge level={patient.priority} showLabel />
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="mc-actions">
        <Link href="/allocator" className="mc-btn mc-btn-outline">
          ← Allocator Home
        </Link>
      </div>
    </div>
  )
}
