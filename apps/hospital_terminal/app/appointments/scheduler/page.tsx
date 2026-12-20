import AppointmentCalendar from "@/components/appointment-calendar-lazy"

export default function SchedulerPage() {
  return <AppointmentCalendar title="Scheduler" fetchUrl="/api/appointments?limit=200" backHref="/appointments" backLabel="← All Appointments" />
}
