import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { dbConnect } from "@/lib/dbConnect"
import PatientModel from "@/model/Patient"
import BedModel from "@/model/Bed"
import AppointmentModel from "@/model/Appointment"
import NotificationModel from "@/model/Notification"
import { getRoleDescription, getAccessLevel } from "@/lib/permissions"
import { PageHead, Stat, Card, Empty, PriorityBadge, StatusBadge } from "@/components/common"
import { AppIcon } from "@/components/icon"
import { Bed, CalendarDays, Users } from "lucide-react"

export default async function DashboardPage() {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  await dbConnect()

  const todayStart = new Date(new Date().setHours(0, 0, 0, 0))
  const todayEnd = new Date(new Date().setHours(23, 59, 59, 999))
  const dateFilter = { dateTime: { $gte: todayStart, $lte: todayEnd } }
  const activeFilter = { ...dateFilter, status: { $in: ["scheduled", "rescheduled", "in_progress"] } }

  const [patientsCount, availableBeds, todayAppointments, notificationsCount, patients, appointments] = await Promise.all([
    PatientModel.countDocuments(),
    BedModel.countDocuments({ status: "available" }),
    AppointmentModel.countDocuments(activeFilter),
    NotificationModel.countDocuments({ userId: session.user.id, read: false }),
    PatientModel.find().sort({ priority: 1 }).limit(10).lean(),
    AppointmentModel.find(activeFilter).sort({ priority: 1 }).populate("patientId").lean(),
  ])

  const role = session.user.role as "admin" | "doctor" | "receptionist" | "user"
  const accessLevel = getAccessLevel(role)
  const roleDescription = getRoleDescription(role)
  const accessLabel = accessLevel === "full" ? "Full Access" : accessLevel === "edit-general" ? "Edit General" : "View Only"

  return (
    <div className="mc-page mc-stack">
      <PageHead
        title={`Welcome, ${session.user.name}!`}
        sub={`Logged in as ${role} · ${roleDescription}`}
        actions={<span className="mc-badge mc-badge-blue">{accessLabel}</span>}
      />

      <div className="mc-grid-auto">
        <Stat label="Total Patients" value={patientsCount} color="#2563eb" icon={<AppIcon name="patients" size={24} tile={48} />} />
        <Stat label="Available Beds" value={availableBeds} color="#16a34a" icon={<AppIcon name="beds" size={24} tile={48} />} />
        <Stat label="Today's Appointments" value={todayAppointments} color="#d97706" icon={<AppIcon name="appointments" size={24} tile={48} />} />
        <Stat label="Unread Notifications" value={notificationsCount} color="#dc2626" icon={<AppIcon name="notification" size={24} tile={48} />} />
      </div>

      <div className="mc-grid-2">
        <section className="mc-card">
          <div className="mc-card-head">
            <h2>Today&apos;s Appointments</h2>
            <p>{new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
          </div>
          {appointments.length === 0 ? (
            <Empty text="No appointments today" icon={<CalendarDays size={40} aria-hidden="true" />} />
          ) : (
            <div className="mc-table-wrap">
              <table className="mc-table">
                <thead>
                  <tr>
                    <th>Patient ID</th>
                    <th>Name</th>
                    <th>Level</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((apt: any) => (
                    <tr key={apt._id}>
                      <td>
                        <span className="mc-code">{apt.patientId?.patientId || "N/A"}</span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{apt.patientName || apt.patientId?.name || "N/A"}</td>
                      <td>
                        <PriorityBadge level={apt.priority} />
                      </td>
                      <td>{new Date(apt.dateTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mc-card">
          <div className="mc-card-head">
            <h2>Patient Queue (<strong>L1</strong>–L3)</h2>
            <p>High priority patients waiting</p>
          </div>
          {patients.filter((p: any) => p.priority <= 3).length === 0 ? (
            <Empty text="No high priority patients" icon={<Users size={40} aria-hidden="true" />} />
          ) : (
            <div className="mc-table-wrap">
              <table className="mc-table">
                <thead>
                  <tr>
                    <th>Patient ID</th>
                    <th>Name</th>
                    <th>Level</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {patients
                    .filter((p: any) => p.priority <= 3)
                    .map((patient: any) => (
                      <tr key={patient._id}>
                        <td>
                          <span className="mc-code">{patient.patientId}</span>
                        </td>
                        <td style={{ fontWeight: 600 }}>{patient.name}</td>
                        <td>
                          <PriorityBadge level={patient.priority} />
                        </td>
                        <td>
                          <StatusBadge ok={patient.assigned} okText="Assigned" noText="Waiting" />
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <Card title="Need a bed or a visit?" sub="Use the allocator for beds, or appointments for scheduling.">
        <div className="mc-actions">
          <a href="/allocator" className="mc-btn mc-btn-primary">
            <Bed size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Allocate Bed
          </a>
          <a href="/appointments" className="mc-btn mc-btn-outline">
            <CalendarDays size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Book Appointment
          </a>
        </div>
      </Card>
    </div>
  )
}
