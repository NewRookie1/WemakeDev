"use client"

import { useState, useEffect, useCallback } from "react"
import { PageHead, Empty } from "@/components/common"
import { PageSkeleton } from "@/components/page-skeleton";
import { CalendarDays, Pill, ClipboardList, RefreshCw, History, Bell, PartyPopper, Check } from "lucide-react"

const NOTIFICATION_TYPES: Record<string, { label: string; icon?: React.ReactNode; badge: string }> = {
  appointment: { label: "Appointment", icon: <CalendarDays size={16} aria-hidden="true" />, badge: "mc-badge mc-badge-blue" },
  bed_allocation: { label: "Bed Allocated", icon: <History size={16} aria-hidden="true" />, badge: "mc-badge mc-badge-green" },
  transfer: { label: "Transfer", icon: <RefreshCw size={16} aria-hidden="true" />, badge: "mc-badge mc-badge-amber" },
  prescription: { label: "Prescription", icon: <Pill size={16} aria-hidden="true" />, badge: "mc-badge mc-badge-l2" },
  test_report: { label: "Test Report", icon: <ClipboardList size={16} aria-hidden="true" />, badge: "mc-badge mc-badge-blue" },
  missed_appointment: { label: "Missed Visit", icon: <Bell size={16} aria-hidden="true" />, badge: "mc-badge mc-badge-red" },
  shift_change: { label: "Shift Change", icon: <History size={16} aria-hidden="true" />, badge: "mc-badge mc-badge-amber" },
  system: { label: "System", icon: <Bell size={16} aria-hidden="true" />, badge: "mc-badge mc-badge-gray" },
}

const PRIORITY_BADGE: Record<string, string> = {
  low: "mc-badge mc-badge-green",
  medium: "mc-badge mc-badge-blue",
  high: "mc-badge mc-badge-amber",
  urgent: "mc-badge mc-badge-red",
}

interface Notification {
  _id: string
  type: string
  title: string
  message: string
  priority: string
  read: boolean
  readAt?: string
  createdAt: string
  data?: Record<string, any>
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all")

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications?limit=200")
      const data = await res.json()
      setNotifications(data.notifications || [])
      setUnreadCount(data.unreadCount || 0)
    } catch {
      // keep current state
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchNotifications()
  }, [fetchNotifications])

  const markAsRead = async (id: string) => {
    await fetch("/api/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "markRead", notificationId: id }),
    })
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)))
    setUnreadCount((prev) => Math.max(0, prev - 1))
  }

  const markAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "markAllRead" }),
    })
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    setUnreadCount(0)
  }

  const filtered = notifications.filter((n) => {
    if (filter === "unread") return !n.read
    if (filter === "read") return n.read
    return true
  })

  if (loading) {
    return <PageSkeleton stats={false} rows={5} />;
  }

  return (
    <div className="mc-page mc-stack" style={{ maxWidth: 920 }}>
      <PageHead
        title="Notifications"
        sub={unreadCount > 0 ? `${unreadCount} unread — newest first` : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><PartyPopper size={16} aria-hidden="true" /> All caught up</span>}
        actions={
          <>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="mc-btn mc-btn-green">
                <Check size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Mark all read
              </button>
            )}
            <button onClick={fetchNotifications} className="mc-btn mc-btn-outline">
              <RefreshCw size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Refresh
            </button>
          </>
        }
      />

      <div className="mc-actions" role="tablist" aria-label="Filter notifications">
        {(["all", "unread", "read"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`mc-btn ${filter === f ? "mc-btn-primary" : "mc-btn-outline"}`} style={{ textTransform: "capitalize" }}>
            {f} ({f === "all" ? notifications.length : f === "unread" ? unreadCount : notifications.length - unreadCount})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <section className="mc-card">
          <Empty text={filter === "unread" ? "No unread notifications" : "No notifications yet"} icon={<Bell size={40} aria-hidden="true" />} />
        </section>
      ) : (
        <div className="mc-stack" style={{ gap: 10 }}>
          {filtered.map((n) => {
            const type = NOTIFICATION_TYPES[n.type] || NOTIFICATION_TYPES.system
            return (
              <article
                key={n._id}
                className="mc-card mc-card-pad"
                style={!n.read ? { borderLeft: "5px solid #2563eb", background: "#f8fbff" } : undefined}
              >
                <div className="mc-actions" style={{ alignItems: "flex-start" }}>
                  {type.icon ? <span style={{ display: "inline-flex", flexShrink: 0, marginTop: 2 }}>{type.icon}</span> : null}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="mc-actions">
                      <span className={type.badge}>{type.label}</span>
                      <span className={PRIORITY_BADGE[n.priority] ?? PRIORITY_BADGE.medium} style={{ textTransform: "uppercase" }}>
                        {n.priority}
                      </span>
                      {!n.read && <span className="mc-badge mc-badge-blue">● New</span>}
                    </div>
                    {n.title && <p style={{ margin: "8px 0 2px", fontWeight: 700, fontSize: "1.02rem" }}>{n.title}</p>}
                    <p style={{ margin: 0, color: "#334155", lineHeight: 1.6 }}>{n.message}</p>
                    <p className="mc-sub" style={{ fontSize: "0.85rem", marginTop: 6 }}>
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {!n.read && (
                    <button onClick={() => markAsRead(n._id)} className="mc-btn mc-btn-outline" style={{ minHeight: 38, fontSize: "0.88rem", flexShrink: 0 }}>
                      Mark read
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
