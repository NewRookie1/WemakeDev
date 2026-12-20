"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { Pill, LockKeyhole, CircleCheck, Hourglass, CircleAlert, UserRound } from "lucide-react";
import { PageSkeleton, TableSkeleton } from "@/components/page-skeleton";

type Filter = "all" | "active" | "completed" | "cancelled";

export default function PharmacyQueuePage() {
  const { data: session, status } = useSession();
  const [list, setList] = useState<any[]>([]);
  const [filter, setFilter] = useState<Filter>("active");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const load = async (f: Filter) => {
    setLoading(true);
    const q = f === "all" ? "?limit=200" : `?status=${f}&limit=200`;
    const res = await fetch(`/api/pharmacy/prescriptions${q}`);
    const data = await res.json().catch(() => ({}));
    setList(data.prescriptions || []);
    setLoading(false);
  };

  useEffect(() => {
    if (status === "authenticated") void load(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const changeFilter = (f: Filter) => {
    setFilter(f);
    void load(f);
  };

  const setStatus = async (id: string, st: "completed" | "cancelled") => {
    setMsg("");
    const res = await fetch("/api/pharmacy/prescriptions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: st }),
    });
    const data = await res.json().catch(() => ({}));
    if (data.success) {
      setMsg(st === "completed" ? "Dispensed." : "↩️ Returned to active queue.");
      void load(filter);
    } else {
      setMsg(`❌ ${data.message || "Failed"}`);
    }
  };

  if (status === "loading") return <PageSkeleton stats={false} rows={4} />;
  if (status === "unauthenticated") {
    return (
      <div className="mc-page" style={{ maxWidth: 520 }}>
        <section className="mc-card mc-card-pad" style={{ textAlign: "center" }}>
          <h1 className="mc-title">Pharmacy</h1>
          <p className="mc-sub" style={{ marginBottom: 16 }}>Pharmacist login required to see doctor prescriptions.</p>
          <Link href="/login" className="mc-btn mc-btn-primary" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <LockKeyhole size={18} aria-hidden="true" />Go to Login
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="mc-page mc-stack">
      <div className="mc-actions" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="mc-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Pill size={24} aria-hidden="true" />Dispense Queue
          </h1>
          <p className="mc-sub">
            {(session?.user as any)?.name} · live from the doctor workflow ·
            {msg ? (
              msg.startsWith("❌") ? (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <CircleAlert size={14} aria-hidden="true" />{` ${msg}`}
                </span>
              ) : (
                ` ${msg}`
              )
            ) : (
              ` ${list.length} shown`
            )}
          </p>
        </div>
        <div className="mc-actions">
          <button onClick={() => void load(filter)} className="mc-btn mc-btn-outline">↻ Refresh</button>
          <button onClick={() => signOut({ callbackUrl: "/login" })} className="mc-btn mc-btn-cyan">Logout</button>
        </div>
      </div>

      <div className="mc-actions">
        {(["active", "completed", "cancelled", "all"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => changeFilter(f)}
            className="mc-btn"
            style={{
              ...(filter === f ? { background: "#7c2d12", color: "#fff", border: "none" } : {}),
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            {f === "active" ? (
              <><Hourglass size={16} aria-hidden="true" />To dispense</>
            ) : f === "completed" ? (
              <><CircleCheck size={16} aria-hidden="true" />Dispensed</>
            ) : f === "cancelled" ? (
              <><CircleAlert size={16} aria-hidden="true" />Cancelled</>
            ) : (
              "All"
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : list.length === 0 ? (
        <section className="mc-card mc-card-pad" style={{ textAlign: "center" }}>
          <p className="mc-sub">Nothing here — write one from the doctor workflow and it appears instantly.</p>
        </section>
      ) : (
        <div className="mc-stack" style={{ gap: 12 }}>
          {list.map((rx) => (
            <article key={rx._id} className="mc-card mc-card-pad">
              <div className="mc-actions" style={{ justifyContent: "space-between" }}>
                <strong style={{ fontSize: "1.05rem", display: "flex", alignItems: "center", gap: 6 }}>
                  <UserRound size={16} aria-hidden="true" />{rx.patientName}
                </strong>
                <span className="mc-code">{rx.status}</span>
              </div>
              <p className="mc-sub" style={{ margin: "4px 0 10px" }}>
                by Dr. {rx.doctorName} · {rx.createdAt ? new Date(rx.createdAt).toLocaleString() : ""} · {rx.notes || "no notes"}
              </p>
              <div className="mc-table-wrap">
                <table className="mc-table">
                  <thead>
                    <tr><th>Medicine</th><th>Dosage</th><th>When</th><th>Duration</th></tr>
                  </thead>
                  <tbody>
                    {(rx.medications || []).map((m: any, i: number) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 700 }}>{m.name}</td>
                        <td>{m.dosage}</td>
                        <td>{m.frequency}</td>
                        <td>{m.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {rx.status === "active" && (
                <div className="mc-actions" style={{ marginTop: 12 }}>
                  <button onClick={() => void setStatus(rx._id, "completed")} className="mc-btn mc-btn-green" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <CircleCheck size={18} aria-hidden="true" />Dispense
                  </button>
                  <button onClick={() => void setStatus(rx._id, "cancelled")} className="mc-btn mc-btn-red">
                    Cancel
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
