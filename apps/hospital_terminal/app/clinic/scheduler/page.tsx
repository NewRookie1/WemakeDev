import AppointmentCalendar from "@/components/appointment-calendar-lazy"

export default function ClinicSchedulerPage() {
  return (
    <AppointmentCalendar
      title="OPD Scheduler"
      fetchUrl="/api/appointments?limit=200"
      backHref="/clinic/appointments"
      backLabel="← OPD Appointments"
    />
  )
}
