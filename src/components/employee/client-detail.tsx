import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Pencil, Save } from "lucide-react";

import { ClientFormDialog } from "@/components/employee/client-form-dialog";
import {
  CURRENT_FY,
  displayValue,
  emptyItInfoValues,
  errorMessage,
  formatTimestamp,
} from "@/components/employee/client-helpers";
import { useClients, useInvalidateClients } from "@/components/employee/use-clients";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ITR_TYPES,
  IT_YEARS,
  type ClientRecord,
  type ItInfoValues,
  type ItYear,
} from "@/lib/client-store";
import { setClientItInfoFn } from "@/lib/clients";

const IT_ROWS: { key: keyof ItInfoValues; label: string }[] = [
  { key: "itrType", label: "ITR TYPE" },
  { key: "netIncome", label: "NET INCOME" },
  { key: "netProfit", label: "NET PROFIT" },
  { key: "tds", label: "TDS" },
  { key: "advanceTax", label: "ADVANCE TAX" },
  { key: "tax", label: "TAX" },
  { key: "lateFine", label: "LATE FINE" },
];

export function ClientDetail({ clientId, onBack }: { clientId: string; onBack: () => void }) {
  const clientsQuery = useClients();
  const [editOpen, setEditOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const clients = clientsQuery.data ?? [];
  const client = clients.find((item) => item.id === clientId) ?? null;

  if (clientsQuery.isLoading) {
    return (
      <div className="grid gap-4">
        <BackButton onBack={onBack} />
        <Card className="rounded-lg border-border shadow-none">
          <CardContent className="p-6 text-sm text-muted-foreground">Loading client…</CardContent>
        </Card>
      </div>
    );
  }

  if (clientsQuery.isError) {
    return (
      <div className="grid gap-4">
        <BackButton onBack={onBack} />
        <Card className="rounded-lg border-border shadow-none">
          <CardContent role="alert" className="p-6 text-sm font-medium text-destructive">
            {errorMessage(clientsQuery.error, "Could not load client.")}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="grid gap-4">
        <BackButton onBack={onBack} />
        <Card className="rounded-lg border-border shadow-none">
          <CardContent className="p-6 text-sm text-muted-foreground">
            Client not found or no longer available.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <BackButton onBack={onBack} />
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Client record
          </p>
          <h1 className="mt-2 break-words text-2xl font-bold tracking-normal sm:text-[28px]">
            {client.clientName}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            SL no {client.slNo}
            {client.fileNo.trim() ? ` · File no ${client.fileNo}` : ""}
          </p>
        </div>
        <Button
          type="button"
          variant="corporate"
          onClick={() => {
            setNotice(null);
            setEditOpen(true);
          }}
        >
          <Pencil aria-hidden="true" />
          EDIT
        </Button>
      </div>

      {notice && (
        <p
          role="status"
          className="mb-4 rounded-md border border-border bg-muted/40 px-3 py-2 text-sm font-medium text-positive"
        >
          {notice}
        </p>
      )}

      <ClientDatabase client={client} />
      <ItInformation client={client} />

      <ClientFormDialog
        mode="edit"
        open={editOpen}
        onOpenChange={setEditOpen}
        client={client}
        onSaved={(saved) => setNotice(`Updated ${saved.clientName}.`)}
      />
    </>
  );
}

function BackButton({ onBack }: { onBack: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="-ml-2 h-auto px-2 py-1 text-muted-foreground"
      onClick={onBack}
    >
      <ArrowLeft aria-hidden="true" />
      Back to clients
    </Button>
  );
}

function DetailItem({
  label,
  value,
  wide = false,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div className={`min-w-0 ${wide ? "sm:col-span-2" : ""}`}>
      <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm">{displayValue(value)}</dd>
    </div>
  );
}

function DetailGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</dl>
    </section>
  );
}

function ClientDatabase({ client }: { client: ClientRecord }) {
  return (
    <Card className="rounded-lg border-border shadow-none">
      <CardHeader className="border-b border-border">
        <CardTitle className="text-base font-semibold">Client database</CardTitle>
        <CardDescription>All client database fields for this record.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 p-4 sm:p-5">
        <DetailGroup title="File details">
          <DetailItem label="SL no" value={String(client.slNo)} />
          <DetailItem label="File no" value={client.fileNo} />
        </DetailGroup>
        <DetailGroup title="Type & constitution">
          <DetailItem label="Type" value={client.type} />
          <DetailItem label="Constitution" value={client.constitution} />
          <DetailItem label="SIP mode" value={client.sipMode} />
        </DetailGroup>
        <DetailGroup title="Client details">
          <DetailItem label="Client name" value={client.clientName} />
          <DetailItem label="Trade name" value={client.tradeName} />
          <DetailItem label="Father's name" value={client.fatherName} />
          <DetailItem label="Anniversary date" value={client.anniversaryDate} />
          <DetailItem label="Residential status" value={client.residentialStatus} />
          <DetailItem label="Address" value={client.address} wide />
        </DetailGroup>
        <DetailGroup title="KYC & tax IDs">
          <DetailItem label="Date of birth" value={client.dateOfBirth} />
          <DetailItem label="Aadhaar no" value={client.aadhaarNo} />
          <DetailItem label="PAN no" value={client.panNo} />
          <DetailItem label="IT password" value={client.itPassword} />
          <DetailItem label="TAN" value={client.tan} />
        </DetailGroup>
        <DetailGroup title="GST">
          <DetailItem label="GST no" value={client.gstNo} />
          <DetailItem label="GST user name" value={client.gstUserName} />
          <DetailItem label="GST password" value={client.gstPassword} />
        </DetailGroup>
        <DetailGroup title="Contact">
          <DetailItem label="Mobile no" value={client.mobileNo} />
          <DetailItem label="Email ID" value={client.emailId} />
        </DetailGroup>
        <DetailGroup title="Investments">
          <DetailItem label="Mutual fund value" value={client.mutualFundValue} />
          <DetailItem label="SIP value" value={client.sipValue} />
        </DetailGroup>
        <DetailGroup title="Vehicles">
          <DetailItem label="Two wheeler numbers" value={client.twoWheelers.join(", ")} />
          <DetailItem label="Four wheeler numbers" value={client.fourWheelers.join(", ")} />
          <DetailItem
            label="Other vehicle numbers"
            value={(client.otherVehicles ?? []).join(", ")}
          />
        </DetailGroup>
        <DetailGroup title="Property & insurance">
          <DetailItem label="Property values" value={client.properties.join(", ")} />
          <DetailItem label="Insurance names" value={client.insurances.join(", ")} />
        </DetailGroup>
        <section className="grid gap-3">
          <h3 className="text-sm font-semibold">Banks</h3>
          {client.banks.length === 0 ? (
            <p className="text-sm text-muted-foreground">—</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {client.banks.map((bank, index) => (
                <div key={index} className="rounded-md border border-border p-3">
                  <p className="text-xs font-semibold text-muted-foreground">Bank {index + 1}</p>
                  <dl className="mt-3 grid gap-3">
                    <DetailItem label="Bank name" value={bank.bankName} />
                    <DetailItem label="Branch" value={bank.branch} />
                    <DetailItem label="Account no" value={bank.accountNo} />
                    <DetailItem label="IFSC code" value={bank.ifscCode} />
                    <DetailItem label="Closing balance" value={bank.closingBalance} />
                  </dl>
                </div>
              ))}
            </div>
          )}
        </section>
        <DetailGroup title="Record details">
          <DetailItem label="Status" value={client.status} />
          <DetailItem label="Assigned to" value={client.assignedTo ?? "Unassigned"} />
          <DetailItem label="Created by" value={client.createdBy} />
          <DetailItem label="Created at" value={formatTimestamp(client.createdAt)} />
          <DetailItem label="Updated at" value={formatTimestamp(client.updatedAt)} />
        </DetailGroup>
      </CardContent>
    </Card>
  );
}

function ItInformation({ client }: { client: ClientRecord }) {
  const [selectedYear, setSelectedYear] = useState<ItYear>(CURRENT_FY);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <Card className="mt-6 rounded-lg border-border shadow-none">
      <CardHeader className="border-b border-border">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <CardTitle className="text-base font-semibold">IT information</CardTitle>
            <CardDescription>
              Saved values across financial years. Choose a financial year to edit its values.
            </CardDescription>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="it-year">Financial year</Label>
            <Select
              value={selectedYear}
              onValueChange={(value) => {
                setSelectedYear(value as ItYear);
                setNotice(null);
                setError(null);
              }}
            >
              <SelectTrigger id="it-year" className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {IT_YEARS.map((year) => (
                  <SelectItem key={year} value={year}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-5 p-4 sm:p-5">
        <div className="overflow-x-auto rounded-lg border border-border">
          <Table className="min-w-[860px]">
            <TableHeader>
              <TableRow className="bg-muted/60 hover:bg-muted/60">
                <TableHead className="px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Row
                </TableHead>
                {IT_YEARS.map((year) => (
                  <TableHead
                    key={year}
                    className={`px-3 text-[11px] font-semibold uppercase tracking-[0.08em] ${
                      year === selectedYear ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    F/Y {year}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {IT_ROWS.map(({ key, label }) => (
                <TableRow key={key}>
                  <TableCell className="px-3 py-2 text-xs font-semibold text-muted-foreground">
                    {label}
                  </TableCell>
                  {IT_YEARS.map((year) => (
                    <TableCell
                      key={year}
                      className={`px-3 py-2 text-sm ${year === selectedYear ? "bg-primary/5" : ""}`}
                    >
                      {displayValue(client.itInfo[year]?.[key] ?? "")}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {notice && (
          <p role="status" className="text-sm font-medium text-positive">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        )}

        <section className="grid gap-3">
          <h3 className="text-sm font-semibold">Edit F/Y {selectedYear}</h3>
          <ItInfoEditor
            key={`${client.id}-${selectedYear}`}
            client={client}
            year={selectedYear}
            onSaved={() => {
              setError(null);
              setNotice(`IT information saved for F/Y ${selectedYear}.`);
            }}
            onError={(message) => {
              setNotice(null);
              setError(message);
            }}
          />
        </section>
      </CardContent>
    </Card>
  );
}

function ItInfoEditor({
  client,
  year,
  onSaved,
  onError,
}: {
  client: ClientRecord;
  year: ItYear;
  onSaved: () => void;
  onError: (message: string) => void;
}) {
  const invalidateClients = useInvalidateClients();
  const [values, setValues] = useState<ItInfoValues>(() => ({
    ...(client.itInfo[year] ?? emptyItInfoValues()),
  }));

  const saveMutation = useMutation({
    mutationFn: (input: ItInfoValues) =>
      setClientItInfoFn({ data: { id: client.id, year, values: input } }),
    onSuccess: () => {
      void invalidateClients();
      onSaved();
    },
    onError: (error) => onError(errorMessage(error, "Could not save IT information.")),
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveMutation.mutate(values);
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {IT_ROWS.map(({ key, label }) => (
          <div key={key} className="grid gap-2">
            <Label htmlFor={`it-${year}-${key}`}>{label}</Label>
            {key === "itrType" ? (
              <Select
                value={values.itrType || "__none__"}
                onValueChange={(next) =>
                  setValues((current) => ({
                    ...current,
                    itrType: next === "__none__" ? "" : next,
                  }))
                }
              >
                <SelectTrigger id={`it-${year}-${key}`}>
                  <SelectValue placeholder="Not specified" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Not specified</SelectItem>
                  {(ITR_TYPES as readonly string[]).includes(values.itrType)
                    ? ITR_TYPES.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))
                    : [values.itrType, ...ITR_TYPES]
                        .filter((option) => option !== "")
                        .map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                id={`it-${year}-${key}`}
                value={values[key]}
                onChange={(event) =>
                  setValues((current) => ({ ...current, [key]: event.target.value }))
                }
              />
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <Button type="submit" variant="corporate" disabled={saveMutation.isPending}>
          <Save aria-hidden="true" />
          {saveMutation.isPending ? "Saving…" : "Save IT information"}
        </Button>
      </div>
    </form>
  );
}
