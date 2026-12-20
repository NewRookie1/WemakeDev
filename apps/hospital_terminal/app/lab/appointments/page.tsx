import AppointmentManager from "@/components/appointment-manager"

export default function LabAppointmentsPage() {
  return (
    <AppointmentManager
      title="Lab Appointments"
      subtitle="Sample collections & test visits · your lab only"
      assigneeRoles={["lab_technician"]}
      assigneeLabel="Lab technician"
      typeOptions={[{ value: "lab-test", label: "Lab Test" }]}
      defaultType="lab-test"
      schedulerHref="/lab/scheduler"
      scopeNote="your lab only"
    />
  )
}
