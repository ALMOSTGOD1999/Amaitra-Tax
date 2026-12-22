import { createServerFn } from "@tanstack/react-start";

import { getSessionFn, requireAdminSession } from "@/lib/auth";
import {
  createClient,
  deleteClient,
  getClient,
  FILING_STATUSES,
  IT_YEARS,
  listClients,
  setClientItInfo,
  updateClient,
  type BankAccount,
  type ClientInput,
  type ClientRecord,
  type ClientUpdateInput,
  type FilingStatus,
  type ItInfoValues,
  type ItYear,
} from "@/lib/client-store";
import { canAccessClient } from "@/lib/tax-permissions";

type UnknownRecord = Record<string, unknown>;

const TEXT_FIELDS = [
  "fileNo",
  "type",
  "constitution",
  "clientName",
  "tradeName",
  "fatherName",
  "address",
  "residentialStatus",
  "dateOfBirth",
  "anniversaryDate",
  "aadhaarNo",
  "panNo",
  "itPassword",
  "tan",
  "gstNo",
  "gstUserName",
  "gstPassword",
  "mobileNo",
  "emailId",
  "mutualFundValue",
  "sipMode",
  "sipValue",
] as const;

function asRecord(input: unknown): UnknownRecord {
  return typeof input === "object" && input !== null ? (input as UnknownRecord) : {};
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function textList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => text(item));
}

function bankAccounts(value: unknown): BankAccount[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const row = asRecord(item);
    return {
      bankName: text(row.bankName),
      branch: text(row.branch),
      accountNo: text(row.accountNo),
      ifscCode: text(row.ifscCode),
      closingBalance: text(row.closingBalance),
    };
  });
}

function optionalAssignedTo(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function filingStatus(value: unknown): FilingStatus {
  const cleaned = text(value).trim();
  return (FILING_STATUSES as readonly string[]).includes(cleaned)
    ? (cleaned as FilingStatus)
    : "Not started";
}

function parseClientInput(source: UnknownRecord): ClientInput {
  return {
    fileNo: text(source.fileNo),
    type: text(source.type),
    constitution: text(source.constitution),
    clientName: text(source.clientName),
    tradeName: text(source.tradeName),
    fatherName: text(source.fatherName),
    address: text(source.address),
    residentialStatus: text(source.residentialStatus),
    dateOfBirth: text(source.dateOfBirth),
    anniversaryDate: text(source.anniversaryDate),
    aadhaarNo: text(source.aadhaarNo),
    panNo: text(source.panNo),
    itPassword: text(source.itPassword),
    tan: text(source.tan),
    gstNo: text(source.gstNo),
    gstUserName: text(source.gstUserName),
    gstPassword: text(source.gstPassword),
    mobileNo: text(source.mobileNo),
    emailId: text(source.emailId),
    banks: bankAccounts(source.banks),
    twoWheelers: textList(source.twoWheelers),
    fourWheelers: textList(source.fourWheelers),
    otherVehicles: textList(source.otherVehicles),
    properties: textList(source.properties),
    insurances: textList(source.insurances),
    mutualFundValue: text(source.mutualFundValue),
    sipMode: text(source.sipMode),
    sipValue: text(source.sipValue),
    status: filingStatus(source.status),
    assignedTo: optionalAssignedTo(source.assignedTo),
  };
}

function parseClientPatch(source: UnknownRecord): ClientUpdateInput {
  const patch: ClientUpdateInput = {};
  const has = (key: string) => Object.prototype.hasOwnProperty.call(source, key);

  for (const field of TEXT_FIELDS) {
    if (has(field)) {
      patch[field] = text(source[field]);
    }
  }
  if (has("assignedTo")) patch.assignedTo = optionalAssignedTo(source.assignedTo);
  if (has("status")) patch.status = filingStatus(source.status);
  if (has("banks")) patch.banks = bankAccounts(source.banks);
  if (has("twoWheelers")) patch.twoWheelers = textList(source.twoWheelers);
  if (has("fourWheelers")) patch.fourWheelers = textList(source.fourWheelers);
  if (has("otherVehicles")) patch.otherVehicles = textList(source.otherVehicles);
  if (has("properties")) patch.properties = textList(source.properties);
  if (has("insurances")) patch.insurances = textList(source.insurances);

  return patch;
}

function parseItInfoValues(source: UnknownRecord): ItInfoValues {
  return {
    itrType: text(source.itrType),
    netIncome: text(source.netIncome),
    netProfit: text(source.netProfit),
    tds: text(source.tds),
    advanceTax: text(source.advanceTax),
    tax: text(source.tax),
    lateFine: text(source.lateFine),
  };
}

export const listClientsFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<ClientRecord[]> => {
    const session = await getSessionFn();
    if (!session) throw new Error("Sign in required.");
    const clients = await listClients();
    return clients.filter((client) => canAccessClient(session.role, session.id, client.assignedTo));
  },
);

export const createClientFn = createServerFn({ method: "POST" })
  .validator((input: unknown): ClientInput => parseClientInput(asRecord(input)))
  .handler(async ({ data }): Promise<ClientRecord> => {
    const session = await getSessionFn();
    if (!session) throw new Error("Sign in required.");
    const assignedTo = session.role === "employee" ? session.id : (data.assignedTo ?? null);
    return createClient({ ...data, assignedTo }, { id: session.id, role: session.role });
  });

export const updateClientFn = createServerFn({ method: "POST" })
  .validator((input: unknown): { id: string; patch: ClientUpdateInput } => {
    const data = asRecord(input);
    const id = text(data.id).trim();
    if (!id) throw new Error("Client ID is required.");
    return { id, patch: parseClientPatch(asRecord(data.patch)) };
  })
  .handler(async ({ data }): Promise<ClientRecord> => {
    const session = await getSessionFn();
    if (!session) throw new Error("Sign in required.");
    const existing = await getClient(data.id);
    if (!existing) throw new Error("Client not found.");
    if (!canAccessClient(session.role, session.id, existing.assignedTo)) {
      throw new Error("You do not have access to this client.");
    }
    const patch: ClientUpdateInput = { ...data.patch };
    if (session.role === "employee") delete patch.assignedTo;
    return updateClient(data.id, patch, { id: session.id, role: session.role });
  });

export const deleteClientFn = createServerFn({ method: "POST" })
  .validator((input: unknown): { id: string } => {
    const data = asRecord(input);
    const id = text(data.id).trim();
    if (!id) throw new Error("Client ID is required.");
    return { id };
  })
  .handler(async ({ data }): Promise<{ id: string }> => {
    await requireAdminSession();
    return deleteClient(data.id);
  });

export const setClientItInfoFn = createServerFn({ method: "POST" })
  .validator((input: unknown): { id: string; year: ItYear; values: ItInfoValues } => {
    const data = asRecord(input);
    const id = text(data.id).trim();
    if (!id) throw new Error("Client ID is required.");
    const year = text(data.year);
    if (!(IT_YEARS as readonly string[]).includes(year)) {
      throw new Error(`Invalid financial year: ${year}.`);
    }
    return {
      id,
      year: year as ItYear,
      values: parseItInfoValues(asRecord(data.values)),
    };
  })
  .handler(async ({ data }): Promise<ClientRecord> => {
    const session = await getSessionFn();
    if (!session) throw new Error("Sign in required.");
    const existing = await getClient(data.id);
    if (!existing) throw new Error("Client not found.");
    if (!canAccessClient(session.role, session.id, existing.assignedTo)) {
      throw new Error("You do not have access to this client.");
    }
    return setClientItInfo(data.id, data.year, data.values);
  });
