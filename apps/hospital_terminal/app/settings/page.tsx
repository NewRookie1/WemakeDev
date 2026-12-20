import { auth } from "@/lib/auth"
import { PageHead, Card, Field } from "@/components/common"
import { AppearanceCard } from "@/components/appearance-card"
import { Save } from "lucide-react"

export default async function SettingsPage() {
  const session = await auth()

  if (!session?.user) {
    return null
  }

  return (
    <div className="mc-page mc-stack" style={{ maxWidth: 640 }}>
      <PageHead title="Settings" sub="Your profile and notification preferences" />

      <Card title="Your profile" sub="Name is editable · email and role are fixed by your account.">
        <div className="mc-stack">
          <Field label="Full name">
            <input className="mc-input" type="text" defaultValue={session.user.name || ""} />
          </Field>
          <Field label="Email (cannot change)">
            <input className="mc-input" type="email" defaultValue={session.user.email || ""} disabled />
          </Field>
          <Field label="Role (cannot change)">
            <input className="mc-input" type="text" value={session.user.role} disabled style={{ textTransform: "capitalize" }} />
          </Field>
          <div>
            <button className="mc-btn mc-btn-primary"><Save size={18} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />Save Changes</button>
          </div>
        </div>
      </Card>

      <AppearanceCard />

      <Card title="Notifications" sub="Choose what alerts you receive.">
        <div className="mc-stack">
          {["Email notifications", "Bed allocation alerts", "Appointment reminders"].map((label) => (
            <label key={label} className="mc-card mc-card-pad mc-clickable" style={{ display: "flex", alignItems: "center", gap: 12, margin: 0 }}>
              <input type="checkbox" defaultChecked style={{ width: 20, height: 20 }} />
              <span style={{ fontWeight: 600 }}>{label}</span>
            </label>
          ))}
        </div>
      </Card>
    </div>
  )
}
