export type ClientStatus = "Ready to file" | "In progress" | "Needs review" | "Filed";

export type ClientSection = {
  id: string;
  title: string;
  fields: { label: string; value: string }[];
};

export type TaxClient = {
  id: string;
  name: string;
  pan: string;
  entity: string;
  assignedTo: string;
  status: ClientStatus;
  updated: string;
  sections: ClientSection[];
};

export type TaxEmployee = {
  id: string;
  name: string;
};

export const taxEmployees: TaxEmployee[] = [
  { id: "moumita-dutta", name: "Moumita Dutta" },
  { id: "debanjan-pal", name: "Debanjan Pal" },
  { id: "sohom-roy", name: "Sohom Roy" },
];

export const getTaxEmployee = (id: string) => taxEmployees.find((employee) => employee.id === id);

export const taxClients: TaxClient[] = [
  {
    id: "ananya-sen",
    name: "Ananya Sen",
    pan: "AAN**4281K",
    entity: "Individual",
    assignedTo: "Moumita Dutta",
    status: "In progress",
    updated: "Today, 10:42 AM",
    sections: [
      { id: "personal", title: "Personal details", fields: [{ label: "PAN", value: "AAN**4281K" }, { label: "Date of birth", value: "14 Feb 1989" }, { label: "Mobile", value: "+91 98••• 48210" }, { label: "City", value: "Kolkata, West Bengal" }] },
      { id: "income", title: "Annual income", fields: [{ label: "Salary income", value: "₹18,40,000" }, { label: "Rental income", value: "₹2,40,000" }, { label: "Interest & other income", value: "₹38,500" }, { label: "Total gross income", value: "₹21,18,500" }] },
      { id: "property", title: "Properties", fields: [{ label: "Property summary", value: "2 residential properties · Kolkata" }, { label: "Home loan outstanding", value: "₹34,50,000" }, { label: "Rental property", value: "Salt Lake · ₹20,000 / month" }] },
      { id: "family", title: "Family details", fields: [{ label: "Spouse", value: "Sourav Sen · 38" }, { label: "Dependants", value: "1 child · 1 parent" }, { label: "Family address", value: "Bidhannagar, Kolkata" }] },
      { id: "business", title: "Business details", fields: [{ label: "Business activity", value: "Not applicable" }, { label: "Annual turnover", value: "—" }, { label: "GST registration", value: "Not registered" }] },
      { id: "insurance", title: "Insurance", fields: [{ label: "Life cover", value: "₹75,00,000" }, { label: "Health cover", value: "₹10,00,000 family floater" }, { label: "Annual premium", value: "₹46,200" }] },
      { id: "liabilities", title: "Loans & debts", fields: [{ label: "Home loan", value: "₹34,50,000 outstanding" }, { label: "Education loan", value: "₹2,10,000 outstanding" }, { label: "Other debts", value: "None reported" }] },
    ],
  },
  {
    id: "arjun-basu",
    name: "Arjun Basu",
    pan: "AAB**7163R",
    entity: "Individual · Business",
    assignedTo: "Sohom Roy",
    status: "Needs review",
    updated: "Today, 9:18 AM",
    sections: [
      { id: "personal", title: "Personal details", fields: [{ label: "PAN", value: "AAB**7163R" }, { label: "Date of birth", value: "22 Aug 1978" }, { label: "Mobile", value: "+91 99••• 71384" }, { label: "City", value: "Howrah, West Bengal" }] },
      { id: "income", title: "Annual income", fields: [{ label: "Business income", value: "₹28,75,000" }, { label: "Salary income", value: "₹0" }, { label: "Interest & other income", value: "₹74,300" }, { label: "Total gross income", value: "₹29,49,300" }] },
      { id: "property", title: "Properties", fields: [{ label: "Property summary", value: "1 commercial · 1 residential" }, { label: "Property value", value: "₹1,42,00,000" }, { label: "Location", value: "Howrah & Central Kolkata" }] },
      { id: "family", title: "Family details", fields: [{ label: "Spouse", value: "Riya Basu · 45" }, { label: "Dependants", value: "2 children" }, { label: "Family address", value: "Shibpur, Howrah" }] },
      { id: "business", title: "Business details", fields: [{ label: "Business name", value: "Basu Electricals" }, { label: "Business activity", value: "Electrical wholesale" }, { label: "Annual turnover", value: "₹1,86,00,000" }] },
      { id: "insurance", title: "Insurance", fields: [{ label: "Life cover", value: "₹50,00,000" }, { label: "Health cover", value: "₹8,00,000 family floater" }, { label: "Annual premium", value: "₹62,800" }] },
      { id: "liabilities", title: "Loans & debts", fields: [{ label: "Working capital loan", value: "₹18,00,000 outstanding" }, { label: "Business vehicle loan", value: "₹6,25,000 outstanding" }, { label: "Other debts", value: "₹1,20,000" }] },
    ],
  },
  {
    id: "meera-ghosh",
    name: "Meera Ghosh",
    pan: "AAG**0936D",
    entity: "Individual",
    assignedTo: "Moumita Dutta",
    status: "Ready to file",
    updated: "Yesterday, 4:36 PM",
    sections: [
      { id: "personal", title: "Personal details", fields: [{ label: "PAN", value: "AAG**0936D" }, { label: "Date of birth", value: "03 May 1992" }, { label: "Mobile", value: "+91 90••• 36128" }, { label: "City", value: "Kolkata, West Bengal" }] },
      { id: "income", title: "Annual income", fields: [{ label: "Salary income", value: "₹12,80,000" }, { label: "Capital gains", value: "₹1,26,400" }, { label: "Interest & other income", value: "₹22,100" }, { label: "Total gross income", value: "₹14,28,500" }] },
      { id: "property", title: "Properties", fields: [{ label: "Property summary", value: "1 residential property · Kolkata" }, { label: "Home loan outstanding", value: "₹21,20,000" }, { label: "Self-occupied", value: "Yes" }] },
      { id: "family", title: "Family details", fields: [{ label: "Spouse", value: "Not applicable" }, { label: "Dependants", value: "1 parent" }, { label: "Family address", value: "Jadavpur, Kolkata" }] },
      { id: "business", title: "Business details", fields: [{ label: "Business activity", value: "Not applicable" }, { label: "Annual turnover", value: "—" }, { label: "GST registration", value: "Not registered" }] },
      { id: "insurance", title: "Insurance", fields: [{ label: "Life cover", value: "₹40,00,000" }, { label: "Health cover", value: "₹5,00,000 individual" }, { label: "Annual premium", value: "₹28,400" }] },
      { id: "liabilities", title: "Loans & debts", fields: [{ label: "Home loan", value: "₹21,20,000 outstanding" }, { label: "Education loan", value: "Closed" }, { label: "Other debts", value: "None reported" }] },
    ],
  },
  {
    id: "sanjay-chatterjee",
    name: "Sanjay Chatterjee",
    pan: "AAC**5029P",
    entity: "Partnership firm",
    assignedTo: "Debanjan Pal",
    status: "In progress",
    updated: "Yesterday, 3:02 PM",
    sections: [
      { id: "personal", title: "Personal details", fields: [{ label: "PAN", value: "AAC**5029P" }, { label: "Date of birth", value: "11 Jan 1972" }, { label: "Mobile", value: "+91 98••• 52903" }, { label: "City", value: "Kolkata, West Bengal" }] },
      { id: "income", title: "Annual income", fields: [{ label: "Business income", value: "₹42,50,000" }, { label: "Partner remuneration", value: "₹16,00,000" }, { label: "Interest & other income", value: "₹1,14,000" }, { label: "Total gross income", value: "₹59,64,000" }] },
      { id: "property", title: "Properties", fields: [{ label: "Property summary", value: "2 commercial properties" }, { label: "Property value", value: "₹2,85,00,000" }, { label: "Location", value: "Burrabazar, Kolkata" }] },
      { id: "family", title: "Family details", fields: [{ label: "Spouse", value: "Madhuri Chatterjee · 49" }, { label: "Dependants", value: "2 children" }, { label: "Family address", value: "Alipore, Kolkata" }] },
      { id: "business", title: "Business details", fields: [{ label: "Business name", value: "Chatterjee Trading & Co." }, { label: "Business activity", value: "Wholesale trading" }, { label: "Annual turnover", value: "₹4,62,00,000" }] },
      { id: "insurance", title: "Insurance", fields: [{ label: "Life cover", value: "₹1,00,00,000" }, { label: "Health cover", value: "₹15,00,000 family floater" }, { label: "Annual premium", value: "₹83,600" }] },
      { id: "liabilities", title: "Loans & debts", fields: [{ label: "Business term loan", value: "₹32,00,000 outstanding" }, { label: "Overdraft", value: "₹12,00,000 limit" }, { label: "Other debts", value: "₹3,50,000" }] },
    ],
  },
  {
    id: "ishita-mukherjee",
    name: "Ishita Mukherjee",
    pan: "AAM**8417N",
    entity: "Individual",
    assignedTo: "Sohom Roy",
    status: "Filed",
    updated: "18 Nov, 2:12 PM",
    sections: [
      { id: "personal", title: "Personal details", fields: [{ label: "PAN", value: "AAM**8417N" }, { label: "Date of birth", value: "29 Sep 1985" }, { label: "Mobile", value: "+91 90••• 41765" }, { label: "City", value: "Durgapur, West Bengal" }] },
      { id: "income", title: "Annual income", fields: [{ label: "Salary income", value: "₹16,40,000" }, { label: "Rental income", value: "₹1,20,000" }, { label: "Interest & other income", value: "₹18,700" }, { label: "Total gross income", value: "₹17,78,700" }] },
      { id: "property", title: "Properties", fields: [{ label: "Property summary", value: "1 residential property · Durgapur" }, { label: "Home loan outstanding", value: "₹12,80,000" }, { label: "Self-occupied", value: "Yes" }] },
      { id: "family", title: "Family details", fields: [{ label: "Spouse", value: "Ritwik Mukherjee · 43" }, { label: "Dependants", value: "1 child" }, { label: "Family address", value: "City Centre, Durgapur" }] },
      { id: "business", title: "Business details", fields: [{ label: "Business activity", value: "Not applicable" }, { label: "Annual turnover", value: "—" }, { label: "GST registration", value: "Not registered" }] },
      { id: "insurance", title: "Insurance", fields: [{ label: "Life cover", value: "₹65,00,000" }, { label: "Health cover", value: "₹10,00,000 family floater" }, { label: "Annual premium", value: "₹41,200" }] },
      { id: "liabilities", title: "Loans & debts", fields: [{ label: "Home loan", value: "₹12,80,000 outstanding" }, { label: "Vehicle loan", value: "Closed" }, { label: "Other debts", value: "None reported" }] },
    ],
  },
  {
    id: "pranab-dutta",
    name: "Pranab Dutta",
    pan: "AAD**6204H",
    entity: "Individual · Professional",
    assignedTo: "Debanjan Pal",
    status: "Needs review",
    updated: "17 Nov, 11:20 AM",
    sections: [
      { id: "personal", title: "Personal details", fields: [{ label: "PAN", value: "AAD**6204H" }, { label: "Date of birth", value: "17 Dec 1981" }, { label: "Mobile", value: "+91 98••• 20461" }, { label: "City", value: "Kolkata, West Bengal" }] },
      { id: "income", title: "Annual income", fields: [{ label: "Professional income", value: "₹22,10,000" }, { label: "Salary income", value: "₹4,50,000" }, { label: "Interest & other income", value: "₹33,900" }, { label: "Total gross income", value: "₹26,93,900" }] },
      { id: "property", title: "Properties", fields: [{ label: "Property summary", value: "1 residential property · Kolkata" }, { label: "Home loan outstanding", value: "₹28,60,000" }, { label: "Self-occupied", value: "Yes" }] },
      { id: "family", title: "Family details", fields: [{ label: "Spouse", value: "Nandita Dutta · 42" }, { label: "Dependants", value: "2 parents" }, { label: "Family address", value: "Behala, Kolkata" }] },
      { id: "business", title: "Business details", fields: [{ label: "Professional practice", value: "Dutta Design Studio" }, { label: "Business activity", value: "Interior design consultancy" }, { label: "Annual receipts", value: "₹26,60,000" }] },
      { id: "insurance", title: "Insurance", fields: [{ label: "Life cover", value: "₹80,00,000" }, { label: "Health cover", value: "₹10,00,000 family floater" }, { label: "Annual premium", value: "₹52,000" }] },
      { id: "liabilities", title: "Loans & debts", fields: [{ label: "Home loan", value: "₹28,60,000 outstanding" }, { label: "Professional equipment loan", value: "₹4,20,000 outstanding" }, { label: "Other debts", value: "None reported" }] },
    ],
  },
];

export const getTaxClient = (id: string) => taxClients.find((client) => client.id === id);

export const statusTone: Record<ClientStatus, string> = {
  "Ready to file": "status-ready",
  "In progress": "status-progress",
  "Needs review": "status-review",
  Filed: "status-filed",
};