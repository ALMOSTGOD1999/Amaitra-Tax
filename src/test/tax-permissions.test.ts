import { describe, expect, it } from "vitest";

import {
  canAccessClient,
  canAccessWorkbooks,
  canUploadClientExcel,
  canViewEmployeeProfile,
} from "@/lib/tax-permissions";

describe("tax office access rules", () => {
  it("reserves workbook access for administrators", () => {
    expect(canAccessWorkbooks("admin")).toBe(true);
    expect(canAccessWorkbooks("employee")).toBe(false);
    expect(canAccessWorkbooks(null)).toBe(false);
  });

  it("shows the employee profile section only to employee accounts", () => {
    expect(canViewEmployeeProfile("employee")).toBe(true);
    expect(canViewEmployeeProfile("admin")).toBe(false);
    expect(canViewEmployeeProfile(null)).toBe(false);
  });

  it("allows staff to upload client Excel files but keeps the sample workspace read-only", () => {
    expect(canUploadClientExcel("employee", false)).toBe(true);
    expect(canUploadClientExcel("admin", false)).toBe(true);
    expect(canUploadClientExcel(null, false)).toBe(false);
    expect(canUploadClientExcel("employee", true)).toBe(false);
  });

  it("limits employees to assigned or unassigned clients", () => {
    expect(canAccessClient("employee", "employee-1", "employee-1")).toBe(true);
    expect(canAccessClient("employee", "employee-1", null)).toBe(true);
    expect(canAccessClient("employee", "employee-1", "employee-2")).toBe(false);
    expect(canAccessClient(null, "employee-1", null)).toBe(false);
    expect(canAccessClient("admin", "admin-1", "employee-2")).toBe(true);
  });
});
