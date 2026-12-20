import AppointmentCalendar from "@/components/appointment-calendar-lazy"

export default function LabSchedulerPage() {
  return (
    <AppointmentCalendar
      title="Lab Scheduler"
      fetchUrl="/api/appointments?limit=200"
      backHref="/lab/appointments"
      backLabel="← Lab Appointments"
    />
  )
}
