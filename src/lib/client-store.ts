import { canAccessClient } from "./tax-permissions";

export const CLIENT_TYPES = [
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
] as const;

export const CONSTITUTIONS = [
  "PROPRITOR",
  "PARTNERSHIP FARM",
  "COMPANY",
  "TRUST",
  "SOCIETY",
  "LLP",
] as const;

export const SIP_MODES = ["MONTHLY", "QUARTERLY", "HALF YEARLY", "YEARLY"] as const;

export const RESIDENTIAL_STATUSES = ["Indian", "NRI", "Others"] as const;

export const ITR_TYPES = ["ITR 1", "ITR 2", "ITR 3", "ITR 4", "ITR 5", "ITR 6", "ITR 7"] as const;

export const FILING_STATUSES = [
  "Not started",
  "In progress",
  "Needs review",
  "Ready to file",
  "Filed",
] as const;

export const IT_YEARS = [
  "2020-21",
  "2021-22",
  "2022-23",
  "2023-24",
  "2024-25",
  "2025-26",
  "2026-27",
] as const;

export type ClientType = (typeof CLIENT_TYPES)[number];
export type Constitution = (typeof CONSTITUTIONS)[number];
export type SipMode = (typeof SIP_MODES)[number];
export type ItYear = (typeof IT_YEARS)[number];
export type FilingStatus = (typeof FILING_STATUSES)[number];

export type BankAccount = {
  bankName: string;
  branch: string;
  accountNo: string;
  ifscCode: string;
  closingBalance: string;
};

export type ItInfoValues = {
  itrType: string;
  netIncome: string;
  netProfit: string;
  tds: string;
  advanceTax: string;
  tax: string;
  lateFine: string;
};

export type ClientRecord = {
  id: string;
  slNo: number;
  fileNo: string;
  type: string;
  constitution: string;
  clientName: string;
  tradeName: string;
  fatherName: string;
  address: string;
  residentialStatus: string;
  dateOfBirth: string;
  anniversaryDate: string;
  aadhaarNo: string;
  panNo: string;
  itPassword: string;
  tan: string;
  gstNo: string;
  gstUserName: string;
  gstPassword: string;
  mobileNo: string;
  emailId: string;
  banks: BankAccount[];
  twoWheelers: string[];
  fourWheelers: string[];
  otherVehicles: string[];
  properties: string[];
  insurances: string[];
  mutualFundValue: string;
  sipMode: string;
  sipValue: string;
  status: FilingStatus;
  assignedTo: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  itInfo: Partial<Record<ItYear, ItInfoValues>>;
};

export type ClientInput = Omit<
  ClientRecord,
  "id" | "slNo" | "createdBy" | "createdAt" | "updatedAt" | "itInfo"
>;

export type ClientUpdateInput = Partial<ClientInput>;

export type ClientActor = {
  id: string;
  role: "admin" | "employee";
};

type StoreFile = {
  clients: ClientRecord[];
};

function cleanText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function normalizeTextList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((item) => item !== "");
}

function normalizeBanks(value: unknown): BankAccount[] {
  if (!Array.isArray(value)) return [];
  const banks: BankAccount[] = [];
  for (const item of value) {
    const row = (item ?? {}) as Partial<BankAccount>;
    const bank: BankAccount = {
      bankName: cleanText(row.bankName).trim(),
      branch: cleanText(row.branch).trim(),
      accountNo: cleanText(row.accountNo).trim(),
      ifscCode: cleanText(row.ifscCode).trim(),
      closingBalance: cleanText(row.closingBalance).trim(),
    };
    const empty =
      !bank.bankName && !bank.branch && !bank.accountNo && !bank.ifscCode && !bank.closingBalance;
    if (!empty) banks.push(bank);
  }
  return banks;
}

function assertEnum(value: string, allowed: readonly string[], label: string): string {
  if (value !== "" && !allowed.includes(value)) {
    throw new Error(`Invalid ${label}: ${value}.`);
  }
  return value;
}

function isItYear(value: string): value is ItYear {
  return (IT_YEARS as readonly string[]).includes(value);
}

function normalizeAssignedTo(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function normalizeStatus(value: unknown): FilingStatus {
  const cleaned = cleanText(value).trim();
  if ((FILING_STATUSES as readonly string[]).includes(cleaned)) {
    return cleaned as FilingStatus;
  }
  return "Not started";
}

function buildInput(raw: ClientInput, actor?: ClientActor): ClientInput {
  const clientName = cleanText(raw.clientName).trim();
  if (!clientName) {
    throw new Error("Client name is required.");
  }

  const type = assertEnum(cleanText(raw.type).trim(), CLIENT_TYPES, "client type");
  const constitution = assertEnum(
    cleanText(raw.constitution).trim(),
    CONSTITUTIONS,
    "constitution",
  );
  const sipMode = assertEnum(cleanText(raw.sipMode).trim(), SIP_MODES, "SIP mode");

  const assignedTo = actor?.role === "employee" ? actor.id : normalizeAssignedTo(raw.assignedTo);

  return {
    fileNo: cleanText(raw.fileNo),
    type,
    constitution,
    clientName,
    tradeName: cleanText(raw.tradeName),
    fatherName: cleanText(raw.fatherName),
    address: cleanText(raw.address),
    residentialStatus: cleanText(raw.residentialStatus),
    dateOfBirth: cleanText(raw.dateOfBirth),
    anniversaryDate: cleanText(raw.anniversaryDate),
    aadhaarNo: cleanText(raw.aadhaarNo),
    panNo: cleanText(raw.panNo),
    itPassword: cleanText(raw.itPassword),
    tan: cleanText(raw.tan),
    gstNo: cleanText(raw.gstNo),
    gstUserName: cleanText(raw.gstUserName),
    gstPassword: cleanText(raw.gstPassword),
    mobileNo: cleanText(raw.mobileNo),
    emailId: cleanText(raw.emailId),
    banks: normalizeBanks(raw.banks),
    twoWheelers: normalizeTextList(raw.twoWheelers),
    fourWheelers: normalizeTextList(raw.fourWheelers),
    otherVehicles: normalizeTextList(raw.otherVehicles),
    properties: normalizeTextList(raw.properties),
    insurances: normalizeTextList(raw.insurances),
    mutualFundValue: cleanText(raw.mutualFundValue),
    sipMode,
    sipValue: cleanText(raw.sipValue),
    status: normalizeStatus(raw.status),
    assignedTo,
  };
}

function toInput(record: ClientRecord): ClientInput {
  return {
    fileNo: record.fileNo,
    type: record.type,
    constitution: record.constitution,
    clientName: record.clientName,
    tradeName: record.tradeName,
    fatherName: record.fatherName,
    address: record.address,
    residentialStatus: record.residentialStatus,
    dateOfBirth: record.dateOfBirth,
    anniversaryDate: record.anniversaryDate,
    aadhaarNo: record.aadhaarNo,
    panNo: record.panNo,
    itPassword: record.itPassword,
    tan: record.tan,
    gstNo: record.gstNo,
    gstUserName: record.gstUserName,
    gstPassword: record.gstPassword,
    mobileNo: record.mobileNo,
    emailId: record.emailId,
    banks: record.banks.map((bank) => ({ ...bank })),
    twoWheelers: [...record.twoWheelers],
    fourWheelers: [...record.fourWheelers],
    otherVehicles: [...record.otherVehicles],
    properties: [...record.properties],
    insurances: [...record.insurances],
    mutualFundValue: record.mutualFundValue,
    sipMode: record.sipMode,
    sipValue: record.sipValue,
    status: record.status,
    assignedTo: record.assignedTo,
  };
}

function normalizeItValues(values: Partial<ItInfoValues> | undefined): ItInfoValues {
  return {
    itrType: cleanText(values?.itrType),
    netIncome: cleanText(values?.netIncome),
    netProfit: cleanText(values?.netProfit),
    tds: cleanText(values?.tds),
    advanceTax: cleanText(values?.advanceTax),
    tax: cleanText(values?.tax),
    lateFine: cleanText(values?.lateFine),
  };
}

function definedPatch(patch: ClientUpdateInput): ClientUpdateInput {
  const result: ClientUpdateInput = {};
  for (const key of Object.keys(patch) as (keyof ClientUpdateInput)[]) {
    const value = patch[key];
    if (value !== undefined) {
      (result as Record<string, unknown>)[key] = value;
    }
  }
  return result;
}

function normalizeStoredClient(record: ClientRecord): ClientRecord {
  return {
    ...record,
    otherVehicles: normalizeTextList(record.otherVehicles),
    anniversaryDate: cleanText(record.anniversaryDate),
    status: normalizeStatus(record.status),
  };
}

async function storeFilePath(): Promise<string> {
  const path = await import("node:path");
  return path.join(process.cwd(), ".data", "clients.json");
}

async function readStore(): Promise<StoreFile> {
  const { readFile } = await import("node:fs/promises");
  const file = await storeFilePath();
  try {
    const raw = await readFile(file, "utf8");
    const parsed = JSON.parse(raw) as Partial<StoreFile>;
    const clients = Array.isArray(parsed.clients) ? parsed.clients : [];
    return { clients: clients.map((client) => normalizeStoredClient(client)) };
  } catch (error) {
    if ((error as { code?: string }).code === "ENOENT") {
      return { clients: [] };
    }
    throw error;
  }
}

async function writeStore(store: StoreFile): Promise<void> {
  const { mkdir, rename, writeFile } = await import("node:fs/promises");
  const path = await import("node:path");
  const file = await storeFilePath();
  const dir = path.dirname(file);
  const temp = path.join(
    dir,
    `clients.${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`,
  );
  await mkdir(dir, { recursive: true });
  await writeFile(temp, JSON.stringify(store, null, 2), "utf8");
  await rename(temp, file);
}

export async function listClients(): Promise<ClientRecord[]> {
  const store = await readStore();
  return [...store.clients].sort((left, right) => left.slNo - right.slNo);
}

export async function getClient(id: string): Promise<ClientRecord | null> {
  const store = await readStore();
  return store.clients.find((client) => client.id === id) ?? null;
}

export async function createClient(input: ClientInput, actor: ClientActor): Promise<ClientRecord> {
  const normalized = buildInput(input, actor);
  const store = await readStore();
  const { randomUUID } = await import("node:crypto");
  const now = new Date().toISOString();
  const nextSlNo = store.clients.reduce((max, client) => Math.max(max, client.slNo), 0) + 1;
  const record: ClientRecord = {
    id: randomUUID(),
    slNo: nextSlNo,
    ...normalized,
    createdBy: actor.id,
    createdAt: now,
    updatedAt: now,
    itInfo: {},
  };
  store.clients.push(record);
  await writeStore(store);
  return record;
}

export async function updateClient(
  id: string,
  patch: ClientUpdateInput,
  actor: ClientActor,
): Promise<ClientRecord> {
  const store = await readStore();
  const index = store.clients.findIndex((client) => client.id === id);
  const existing = store.clients[index];
  if (index === -1 || !existing) {
    throw new Error("Client not found.");
  }
  if (!canAccessClient(actor.role, actor.id, existing.assignedTo)) {
    throw new Error("You do not have access to this client.");
  }

  const safePatch = definedPatch(patch);
  if (actor.role === "employee") {
    delete safePatch.assignedTo;
  }

  const normalized = buildInput({ ...toInput(existing), ...safePatch });
  const updated: ClientRecord = {
    ...existing,
    ...normalized,
    id: existing.id,
    slNo: existing.slNo,
    createdBy: existing.createdBy,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
    itInfo: existing.itInfo,
  };
  store.clients[index] = updated;
  await writeStore(store);
  return updated;
}

export async function deleteClient(id: string): Promise<{ id: string }> {
  const store = await readStore();
  const index = store.clients.findIndex((client) => client.id === id);
  const existing = store.clients[index];
  if (index === -1 || !existing) {
    throw new Error("Client not found.");
  }
  store.clients.splice(index, 1);
  await writeStore(store);
  return { id: existing.id };
}

export async function setClientItInfo(
  id: string,
  year: ItYear,
  values: Partial<ItInfoValues>,
): Promise<ClientRecord> {
  if (!isItYear(year)) {
    throw new Error(`Invalid financial year: ${year}.`);
  }

  const store = await readStore();
  const index = store.clients.findIndex((client) => client.id === id);
  const existing = store.clients[index];
  if (index === -1 || !existing) {
    throw new Error("Client not found.");
  }

  const updated: ClientRecord = {
    ...existing,
    itInfo: { ...existing.itInfo, [year]: normalizeItValues(values) },
    updatedAt: new Date().toISOString(),
  };
  store.clients[index] = updated;
  await writeStore(store);
  return updated;
}
