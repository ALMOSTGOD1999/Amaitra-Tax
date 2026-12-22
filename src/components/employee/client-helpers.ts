import type { ClientInput, ClientRecord, ItInfoValues, ItYear } from "@/lib/client-store";

export const CURRENT_FY: ItYear = "2026-27";

export const MAX_LIST_ROWS = 4;

export function emptyClientInput(): ClientInput {
  return {
    fileNo: "",
    type: "",
    constitution: "",
    clientName: "",
    tradeName: "",
    fatherName: "",
    address: "",
    residentialStatus: "",
    dateOfBirth: "",
    anniversaryDate: "",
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
    otherVehicles: [],
    properties: [],
    insurances: [],
    mutualFundValue: "",
    sipMode: "",
    sipValue: "",
    status: "Not started",
    assignedTo: null,
  };
}

export function clientToInput(client: ClientRecord): ClientInput {
  return {
    fileNo: client.fileNo,
    type: client.type,
    constitution: client.constitution,
    clientName: client.clientName,
    tradeName: client.tradeName,
    fatherName: client.fatherName,
    address: client.address,
    residentialStatus: client.residentialStatus,
    dateOfBirth: client.dateOfBirth,
    anniversaryDate: client.anniversaryDate,
    aadhaarNo: client.aadhaarNo,
    panNo: client.panNo,
    itPassword: client.itPassword,
    tan: client.tan,
    gstNo: client.gstNo,
    gstUserName: client.gstUserName,
    gstPassword: client.gstPassword,
    mobileNo: client.mobileNo,
    emailId: client.emailId,
    banks: client.banks.map((bank) => ({ ...bank })),
    twoWheelers: [...client.twoWheelers],
    fourWheelers: [...client.fourWheelers],
    otherVehicles: [...(client.otherVehicles ?? [])],
    properties: [...client.properties],
    insurances: [...client.insurances],
    mutualFundValue: client.mutualFundValue,
    sipMode: client.sipMode,
    sipValue: client.sipValue,
    status: client.status,
    assignedTo: client.assignedTo,
  };
}

export function emptyItInfoValues(): ItInfoValues {
  return {
    itrType: "",
    netIncome: "",
    netProfit: "",
    tds: "",
    advanceTax: "",
    tax: "",
    lateFine: "",
  };
}

export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

const STATUS_TONES: Record<string, string> = {
  "Not started": "bg-muted text-muted-foreground",
  "In progress": "bg-information/10 text-information",
  "Needs review": "bg-warning/10 text-warning",
  "Ready to file": "bg-positive/10 text-positive",
  Filed: "bg-primary/10 text-primary",
};

export function statusBadgeClass(status: string): string {
  return STATUS_TONES[status] ?? STATUS_TONES["Not started"];
}

export function displayValue(value: string): string {
  return value.trim() ? value : "—";
}

export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
