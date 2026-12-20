// Single source of truth for "where does this logged-in user land".
//
// Used by the facility router (/facility), the landing page (app/page.tsx)
// and the login page (app/login/page.tsx) so a role/facilityType can never
// route to a different home depending on which door the user came through.
//
// Order matters: role-specific panels win over facility-type panels, which
// win over the shared hospital dashboard.

export function homeForRole(role?: string | null, facilityType?: string | null): string {
  switch (role) {
    case "superadmin":
      return "/super-admin/facilities"
    case "pharmacist":
      return "/pharmacy"
    case "hr":
      return "/hr"
    case "lab_technician":
      return "/lab"
    case "doctor":
      // Clinic doctors work from the OPD desk; hospital doctors from the
      // workflow inbox. Legacy doctors have no facilityType -> hospital.
      return facilityType === "clinic" ? "/clinic" : "/doctor/workflow"
    case "receptionist":
      return "/appointments"
    case "patient":
      return "/doctor/cases"
    case "admin":
      return "/dashboard"
    default:
      // Unknown/view-only roles: land on their facility's own desk.
      if (facilityType === "clinic") return "/clinic"
      if (facilityType === "lab") return "/lab"
      return "/dashboard"
  }
}
