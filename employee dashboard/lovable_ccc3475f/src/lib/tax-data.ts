import type { Database } from "@/integrations/supabase/types";

export type ClientRow = Database["public"]["Tables"]["clients"]["Row"];

export interface TaxClient {
  id: string;
  name: string;
  pan: string;
  clientType: string;
  contactPhone: string;
  contactEmail: string;
  taxYear: string;
  filingStatus: string;
  annualIncome: number;
  loans: string[];
  properties: string[];
  familyDetails: string;
  businessDetails: string;
  insurance: string[];
  debts: string[];
  assignedTo: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  demo?: boolean;
}

function stringList(value: ClientRow["loans"]): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

export function mapClientRow(row: ClientRow): TaxClient {
  return {
    id: row.id,
    name: row.name,
    pan: row.pan ?? "",
    clientType: row.client_type,
    contactPhone: row.contact_phone,
    contactEmail: row.contact_email,
    taxYear: row.tax_year,
    filingStatus: row.filing_status,
    annualIncome: Number(row.annual_income),
    loans: stringList(row.loans),
    properties: stringList(row.properties),
    familyDetails: row.family_details,
    businessDetails: row.business_details,
    insurance: stringList(row.insurance),
    debts: stringList(row.debts),
    assignedTo: row.assigned_to,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const DEMO_CLIENTS: TaxClient[] = [
  {
    id: "sample-client-01",
    name: "Ananya Desai",
    pan: "A•••••4K",
    clientType: "Individual",
    contactPhone: "+91 98••• 42180",
    contactEmail: "ananya@example.test",
    taxYear: "2026-27",
    filingStatus: "Ready for review",
    annualIncome: 1840000,
    loans: ["Home loan · ₹42,00,000 outstanding · ₹38,500/month"],
    properties: ["Apartment · Pune · Joint ownership"],
    familyDetails: "Spouse and one dependent child",
    businessDetails: "No business income recorded",
    insurance: ["Term cover · ₹1,00,00,000", "Health cover · family floater"],
    debts: ["Education loan · ₹2,40,000 outstanding"],
    assignedTo: null,
    createdBy: "demo",
    createdAt: "2026-04-12T09:00:00.000Z",
    updatedAt: "2026-11-20T09:00:00.000Z",
    demo: true,
  },
  {
    id: "sample-client-02",
    name: "Mehta & Sons Traders",
    pan: "B•••••9R",
    clientType: "Business",
    contactPhone: "+91 98••• 18732",
    contactEmail: "accounts@example.test",
    taxYear: "2026-27",
    filingStatus: "In progress",
    annualIncome: 7620000,
    loans: ["Working capital · ₹18,00,000 sanctioned"],
    properties: ["Commercial unit · Ahmedabad"],
    familyDetails: "Family-run partnership; two partners",
    businessDetails: "Wholesale textiles · books pending bank reconciliation",
    insurance: ["Shop policy · renewal due in August"],
    debts: ["Trade payables · ₹6,80,000"],
    assignedTo: null,
    createdBy: "demo",
    createdAt: "2026-05-04T09:00:00.000Z",
    updatedAt: "2026-11-21T09:00:00.000Z",
    demo: true,
  },
  {
    id: "sample-client-03",
    name: "Rohan Kulkarni",
    pan: "C•••••7M",
    clientType: "Individual",
    contactPhone: "+91 99••• 63041",
    contactEmail: "rohan@example.test",
    taxYear: "2026-27",
    filingStatus: "Not started",
    annualIncome: 1260000,
    loans: ["Vehicle loan · ₹5,20,000 outstanding"],
    properties: ["Residential plot · Nashik"],
    familyDetails: "Spouse; parents listed as dependants",
    businessDetails: "Consulting income · quarterly statements requested",
    insurance: ["Health cover · individual"],
    debts: ["Credit card balance · ₹34,000"],
    assignedTo: null,
    createdBy: "demo",
    createdAt: "2026-07-19T09:00:00.000Z",
    updatedAt: "2026-11-18T09:00:00.000Z",
    demo: true,
  },
  {
    id: "sample-client-04",
    name: "Nila Rao",
    pan: "D•••••2P",
    clientType: "Individual",
    contactPhone: "+91 97••• 85216",
    contactEmail: "nila@example.test",
    taxYear: "2026-27",
    filingStatus: "Filed",
    annualIncome: 2380000,
    loans: [],
    properties: ["Residential apartment · Bengaluru"],
    familyDetails: "Self and spouse; no dependants",
    businessDetails: "Salary and investment income",
    insurance: ["Term cover · ₹75,00,000", "Health cover · employer plan"],
    debts: [],
    assignedTo: null,
    createdBy: "demo",
    createdAt: "2026-03-30T09:00:00.000Z",
    updatedAt: "2026-11-16T09:00:00.000Z",
    demo: true,
  },
  {
    id: "sample-client-05",
    name: "Harborlight Design Studio",
    pan: "E•••••6S",
    clientType: "Business",
    contactPhone: "+91 96••• 27054",
    contactEmail: "studio@example.test",
    taxYear: "2026-27",
    filingStatus: "In progress",
    annualIncome: 4930000,
    loans: [],
    properties: ["Studio office · Mumbai · Leased"],
    familyDetails: "Two partners; individual family details on file",
    businessDetails: "Design services · three contractors · expense ledger due",
    insurance: ["Professional indemnity · active"],
    debts: ["Equipment finance · ₹3,10,000 outstanding"],
    assignedTo: null,
    createdBy: "demo",
    createdAt: "2026-08-02T09:00:00.000Z",
    updatedAt: "2026-11-22T09:00:00.000Z",
    demo: true,
  },
];