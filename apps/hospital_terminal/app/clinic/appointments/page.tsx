import AppointmentManager from "@/components/appointment-manager"

export default function ClinicAppointmentsPage() {
  return (
    <AppointmentManager
      title="OPD Appointments"
      subtitle="Consultations & follow-ups · your clinic only"
      assigneeRoles={["doctor"]}
      assigneeLabel="Doctor"
      typeOptions={[
        { value: "consultation", label: "Consultation" },
        { value: "followup", label: "Follow-up" },
        { value: "emergency", label: "Emergency" },
      ]}
      defaultType="consultation"
      schedulerHref="/clinic/scheduler"
      scopeNote="your clinic only"
    />
  )
}
