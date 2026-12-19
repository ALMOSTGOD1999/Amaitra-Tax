export type TaxRole = "admin" | "employee";

export function canAccessWorkbooks(role: TaxRole | null): boolean {
  return role === "admin";
}

export function canViewEmployeeProfile(role: TaxRole | null): boolean {
  return role === "employee";
}

export function canUploadClientExcel(role: TaxRole | null, readOnly: boolean): boolean {
  return !readOnly && (role === "admin" || role === "employee");
}

export function canAccessClient(
  role: TaxRole | null,
  userId: string | null,
  assignedTo: string | null,
): boolean {
  if (role === "admin") return true;
  if (role !== "employee" || userId === null) return false;
  return assignedTo === null || assignedTo === userId;
}
