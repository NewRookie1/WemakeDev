export type Role = "admin" | "doctor" | "lab_technician" | "receptionist" | "user" | "patient" | "superadmin"

export type Permission =
  | "patients:read"
  | "patients:write"
  | "patients:delete"
  | "beds:read"
  | "beds:write"
  | "appointments:read"
  | "appointments:write"
  | "appointments:cancel"
  | "cases:read"
  | "cases:write"
  | "cases:write-general"
  | "prescriptions:read"
  | "prescriptions:write"
  | "testReports:read"
  | "testReports:write"
  | "shifts:read"
  | "shifts:write"
  | "users:read"
  | "users:write"
  | "users:delete"
  | "wards:read"
  | "wards:write"
  | "notifications:read"
  | "notifications:write"
  | "settings:read"
  | "settings:write"

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  admin: [
    "patients:read", "patients:write", "patients:delete",
    "beds:read", "beds:write",
    "appointments:read", "appointments:write", "appointments:cancel",
    "cases:read", "cases:write",
    "prescriptions:read", "prescriptions:write",
    "testReports:read", "testReports:write",
    "shifts:read", "shifts:write",
    "users:read", "users:write", "users:delete",
    "wards:read", "wards:write",
    "notifications:read", "notifications:write",
    "settings:read", "settings:write",
  ],
  doctor: [
    "patients:read", "patients:write",
    "beds:read",
    "appointments:read", "appointments:write", "appointments:cancel",
    "cases:read", "cases:write",
    "prescriptions:read", "prescriptions:write",
    "testReports:read", "testReports:write",
    "shifts:read",
    "wards:read",
    "notifications:read", "notifications:write",
    "settings:read",
  ],
  // Lab Technician: same case-file rights as a Doctor (edit + view the file,
  // incl. test reports) but no bed/appointment management.
  // Lab techs manage their own facility's lab appointments (book + cancel).
  lab_technician: [
    "patients:read",
    "beds:read",
    "appointments:read", "appointments:write", "appointments:cancel",
    "cases:read", "cases:write",
    "prescriptions:read", "prescriptions:write",
    "testReports:read", "testReports:write",
    "shifts:read",
    "wards:read",
    "notifications:read", "notifications:write",
    "settings:read",
  ],
  receptionist: [
    "patients:read", "patients:write",
    "beds:read",
    "appointments:read", "appointments:write",
    "cases:read", "cases:write-general",
    "prescriptions:read",
    "testReports:read",
    "shifts:read",
    "wards:read",
    "notifications:read", "notifications:write",
    "settings:read",
  ],
  user: [
    "patients:read",
    "beds:read",
    "appointments:read",
    "cases:read",
    "prescriptions:read",
    "testReports:read",
    "shifts:read",
    "wards:read",
    "notifications:read",
    "settings:read",
  ],
  // Patient: view/print own case file + prescriptions only (own-record
  // scoping is enforced in the case/prescription/test-report GET routes via
  // the user's linkedPatientId — no write permissions at all).
  patient: [
    "patients:read",
    "cases:read",
    "prescriptions:read",
    "testReports:read",
    "settings:read",
  ],
  // Superadmin manages ONLY facilities (hospitals/clinics) via the dedicated
  // Super Admin section — no access to clinical/terminal APIs.
  superadmin: [],
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) || false
}

export function canEdit(role: Role): boolean {
  return role === "admin" || role === "doctor" || role === "lab_technician"
}

// Case-file sections: full editors plus receptionists, who are limited to
// the generalInfo section (enforced per-section in the PATCH route) — see
// getAccessLevel below for the role → access-level mapping.

export function getAccessLevel(role: Role): "full" | "edit-general" | "view-only" {
  if (role === "admin" || role === "doctor" || role === "lab_technician") return "full"
  if (role === "receptionist") return "edit-general"
  return "view-only"
}

export function getRoleDescription(role: Role): string {
  switch (role) {
    case "admin":
      return "Full access to all features"
    case "doctor":
      return "Full access - Edit all records, create prescriptions and case files"
    case "lab_technician":
      return "Clinical access - Edit and view case files, prescriptions and test reports"
    case "receptionist":
      return "Edit general information only - Cannot modify medical records"
    case "patient":
      return "View and print own case file and prescriptions only"
    case "user":
      return "View and print records only"
    default:
      return "Limited access"
  }
}

export function getEditableFields(role: Role, resource: string): string[] {
  if (role === "admin" || role === "doctor" || role === "lab_technician") {
    return ["*"]
  }
  
  if (role === "receptionist") {
    switch (resource) {
      case "patient":
        return ["name", "phone", "address", "emergencyContact"]
      case "appointment":
        return ["dateTime", "type", "reason"]
      case "case":
        return ["generalInfo"]
      default:
        return []
    }
  }
  
  return []
}
