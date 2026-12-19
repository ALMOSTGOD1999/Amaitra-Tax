import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CLIENT_TYPES,
  CONSTITUTIONS,
  IT_YEARS,
  SIP_MODES,
  createClient,
  deleteClient,
  getClient,
  listClients,
  setClientItInfo,
  updateClient,
  type ClientInput,
} from "@/lib/client-store";
import { canAccessClient } from "@/lib/tax-permissions";

const EMPLOYEE = { id: "employee-1", role: "employee" as const };
const ADMIN = { id: "Admin", role: "admin" as const };

function baseInput(overrides: Partial<ClientInput> = {}): ClientInput {
  return {
    fileNo: "",
    type: "",
    constitution: "",
    clientName: "Asha Devi",
    tradeName: "",
    fatherName: "",
    address: "",
    residentialStatus: "",
    dateOfBirth: "",
    aadhaarNo: "",
    panNo: "",
    itPassword: "",
    tan: "",
    gstNo: "",
    gstUserName: "",
    gstPassword: "",
    mobileNo: "",
    emailId: "",
    banks: [],
    twoWheelers: [],
    fourWheelers: [],
    properties: [],
    insurances: [],
    mutualFundValue: "",
    sipMode: "",
    sipValue: "",
    assignedTo: null,
    ...overrides,
  };
}

describe("client store", () => {
  let tempDir = "";
  let cwdSpy: { mockRestore: () => void } | null = null;

  beforeEach(async () => {
    tempDir = await mkdtemp(path.join(tmpdir(), "am-clients-"));
    cwdSpy = vi.spyOn(process, "cwd").mockReturnValue(tempDir);
  });

  afterEach(async () => {
    cwdSpy?.mockRestore();
    await rm(tempDir, { recursive: true, force: true });
  });

  it("exports the client database sheet enums", () => {
    expect(CLIENT_TYPES).toEqual([
      "SALARY",
      "PENSIONER",
      "FAMILY PENSION",
      "INTEREST INCOME",
      "COMMISSION INCOME",
      "BUSINESS",
      "PROFESSION",
      "CAPITAL GAIN",
      "INCOME FROM HOUSE PROPERTY",
      "AGRICULTURE INCOME",
      "OTHERS",
    ]);
    expect(CONSTITUTIONS).toEqual([
      "PROPRITOR",
      "PARTNERSHIP FARM",
      "COMPANY",
      "TRUST",
      "SOCIETY",
      "LLP",
    ]);
    expect(SIP_MODES).toEqual(["MONTHLY", "QUARTERLY", "HALF YEARLY", "YEARLY"]);
    expect(IT_YEARS).toEqual([
      "2020-21",
      "2021-22",
      "2022-23",
      "2023-24",
      "2024-25",
      "2025-26",
      "2026-27",
    ]);
  });

  it("creates, updates, stores IT information and deletes a client", async () => {
    const created = await createClient(
      baseInput({
        type: "SALARY",
        constitution: "PROPRITOR",
        sipMode: "MONTHLY",
        assignedTo: null,
      }),
      EMPLOYEE,
    );
    expect(created.slNo).toBe(1);
    expect(created.createdBy).toBe("employee-1");
    expect(created.assignedTo).toBe("employee-1");
    expect(created.itInfo).toEqual({});
    expect(await listClients()).toHaveLength(1);
    expect((await getClient(created.id))?.clientName).toBe("Asha Devi");

    const updated = await updateClient(created.id, { panNo: "ABCDE1234F" }, EMPLOYEE);
    expect(updated.panNo).toBe("ABCDE1234F");

    const withIt = await setClientItInfo(created.id, "2026-27", {
      itrType: "ITR-1",
      netIncome: "500000",
    });
    expect(withIt.itInfo["2026-27"]?.itrType).toBe("ITR-1");
    expect(withIt.itInfo["2026-27"]?.tds).toBe("");

    const second = await createClient(baseInput({ clientName: "Second" }), ADMIN);
    expect(second.slNo).toBe(2);
    expect(second.assignedTo).toBeNull();

    expect(canAccessClient("employee", "employee-1", second.assignedTo)).toBe(true);
    expect(canAccessClient("employee", "employee-2", created.assignedTo)).toBe(false);

    await deleteClient(second.id);
    expect(await listClients()).toHaveLength(1);
    await expect(deleteClient("missing")).rejects.toThrow("Client not found.");
  });

  it("rejects a missing name and invalid enum values", async () => {
    await expect(createClient(baseInput({ clientName: "  " }), ADMIN)).rejects.toThrow(
      "Client name is required.",
    );
    await expect(createClient(baseInput({ type: "NOPE" }), ADMIN)).rejects.toThrow(
      "Invalid client type",
    );
    await expect(createClient(baseInput({ constitution: "NOPE" }), ADMIN)).rejects.toThrow(
      "Invalid constitution",
    );
    await expect(createClient(baseInput({ sipMode: "NOPE" }), ADMIN)).rejects.toThrow(
      "Invalid SIP mode",
    );
  });
});
