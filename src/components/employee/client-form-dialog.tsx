import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { Plus, Save, Trash2, UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  CLIENT_TYPES,
  CONSTITUTIONS,
  FILING_STATUSES,
  RESIDENTIAL_STATUSES,
  SIP_MODES,
  type BankAccount,
  type ClientInput,
  type ClientRecord,
  type FilingStatus,
} from "@/lib/client-store";
import { createClientFn, updateClientFn } from "@/lib/clients";
import {
  clientToInput,
  emptyClientInput,
  errorMessage,
  MAX_LIST_ROWS,
} from "@/components/employee/client-helpers";
import { useInvalidateClients } from "@/components/employee/use-clients";

const ENUM_NONE = "__none__";

type ClientFormMode = "create" | "edit";

function EnumSelect({
  id,
  value,
  options,
  onChange,
}: {
  id: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  return (
    <Select
      value={value === "" ? ENUM_NONE : value}
      onValueChange={(next) => onChange(next === ENUM_NONE ? "" : next)}
    >
      <SelectTrigger id={id}>
        <SelectValue placeholder="Not specified" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ENUM_NONE}>Not specified</SelectItem>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  className = "",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={`grid gap-2 ${className}`}>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 rounded-lg border border-border p-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function StringListEditor({
  idPrefix,
  label,
  hint,
  itemLabel,
  items,
  placeholder,
  onChange,
}: {
  idPrefix: string;
  label: string;
  hint?: string;
  itemLabel: string;
  items: string[];
  placeholder: string;
  onChange: (items: string[]) => void;
}) {
  const canAdd = items.length < MAX_LIST_ROWS;
  return (
    <div className="grid content-start gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium leading-none">
          {label}
          {hint && <span className="ml-1.5 text-xs font-normal text-muted-foreground">{hint}</span>}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canAdd}
          aria-label={`Add ${itemLabel.toLowerCase()}`}
          onClick={() => onChange([...items, ""])}
        >
          <Plus aria-hidden="true" />
          Add
        </Button>
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-muted-foreground">None added yet.</p>
      ) : (
        <div className="grid gap-2">
          {items.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                id={index === 0 ? idPrefix : `${idPrefix}-${index}`}
                aria-label={`${itemLabel} ${index + 1}`}
                placeholder={placeholder}
                value={item}
                onChange={(event) =>
                  onChange(items.map((current, i) => (i === index ? event.target.value : current)))
                }
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="shrink-0"
                aria-label={`Remove ${itemLabel.toLowerCase()} ${index + 1}`}
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function BankListEditor({
  banks,
  onChange,
}: {
  banks: BankAccount[];
  onChange: (banks: BankAccount[]) => void;
}) {
  function updateBank(index: number, field: keyof BankAccount, value: string) {
    onChange(banks.map((bank, i) => (i === index ? { ...bank, [field]: value } : bank)));
  }

  return (
    <div className="grid gap-3 sm:col-span-2">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium leading-none">Banks</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label="Add bank"
          onClick={() =>
            onChange([
              ...banks,
              { bankName: "", branch: "", accountNo: "", ifscCode: "", closingBalance: "" },
            ])
          }
        >
          <Plus aria-hidden="true" />
          Add bank
        </Button>
      </div>
      {banks.length === 0 ? (
        <p className="text-xs text-muted-foreground">No bank accounts added.</p>
      ) : (
        banks.map((bank, index) => (
          <div key={index} className="grid gap-3 rounded-md border border-border bg-background p-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-muted-foreground">Bank {index + 1}</p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                aria-label={`Remove bank ${index + 1}`}
                onClick={() => onChange(banks.filter((_, i) => i !== index))}
              >
                <Trash2 aria-hidden="true" />
                Remove
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField
                id={`bank-${index}-bank-name`}
                label="Bank name"
                value={bank.bankName}
                onChange={(value) => updateBank(index, "bankName", value)}
              />
              <TextField
                id={`bank-${index}-branch`}
                label="Branch"
                value={bank.branch}
                onChange={(value) => updateBank(index, "branch", value)}
              />
              <TextField
                id={`bank-${index}-account-no`}
                label="Account no"
                value={bank.accountNo}
                onChange={(value) => updateBank(index, "accountNo", value)}
              />
              <TextField
                id={`bank-${index}-ifsc-code`}
                label="IFSC code"
                value={bank.ifscCode}
                onChange={(value) => updateBank(index, "ifscCode", value)}
              />
              <TextField
                id={`bank-${index}-closing-balance`}
                label="Closing balance"
                value={bank.closingBalance}
                onChange={(value) => updateBank(index, "closingBalance", value)}
              />
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export function ClientFormDialog({
  open,
  onOpenChange,
  mode,
  client,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: ClientFormMode;
  client?: ClientRecord | undefined;
  onSaved?: ((client: ClientRecord) => void) | undefined;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-[calc(100vw-2rem)] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{mode === "edit" ? "Edit client" : "Add client"}</DialogTitle>
          <DialogDescription>
            {mode === "edit"
              ? "Update the client database details for this record."
              : "Enter the client database details from the client sheet. Only the client name is required."}
          </DialogDescription>
        </DialogHeader>
        <ClientForm
          mode={mode}
          client={client}
          onSaved={onSaved}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ClientForm({
  mode,
  client,
  onSaved,
  onClose,
}: {
  mode: ClientFormMode;
  client?: ClientRecord | undefined;
  onSaved?: ((client: ClientRecord) => void) | undefined;
  onClose: () => void;
}) {
  const invalidateClients = useInvalidateClients();
  const [draft, setDraft] = useState<ClientInput>(() =>
    mode === "edit" && client ? clientToInput(client) : emptyClientInput(),
  );
  const [nameError, setNameError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const saveMutation = useMutation({
    mutationFn: (payload: ClientInput) =>
      mode === "edit" && client
        ? updateClientFn({ data: { id: client.id, patch: payload } })
        : createClientFn({ data: payload }),
    onSuccess: (saved) => {
      void invalidateClients();
      onSaved?.(saved);
      onClose();
    },
    onError: (error) => setSubmitError(errorMessage(error, "Could not save client.")),
  });

  function setField<K extends keyof ClientInput>(key: K, value: ClientInput[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    if (!draft.clientName.trim()) {
      setNameError("Client name is required.");
      return;
    }
    setNameError(null);
    saveMutation.mutate({
      ...draft,
      clientName: draft.clientName.trim(),
      banks: draft.banks.filter((bank) => Object.values(bank).some((value) => value.trim() !== "")),
      twoWheelers: draft.twoWheelers.map((item) => item.trim()).filter(Boolean),
      fourWheelers: draft.fourWheelers.map((item) => item.trim()).filter(Boolean),
      otherVehicles: draft.otherVehicles.map((item) => item.trim()).filter(Boolean),
      properties: draft.properties.map((item) => item.trim()).filter(Boolean),
      insurances: draft.insurances.map((item) => item.trim()).filter(Boolean),
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5">
      <FormSection title="File details">
        <div className="grid gap-2">
          <Label htmlFor="client-sl-no">SL no</Label>
          <Input
            id="client-sl-no"
            value={client ? String(client.slNo) : ""}
            placeholder="Auto-generated"
            disabled
            readOnly
          />
        </div>
        <TextField
          id="client-file-no"
          label="File no"
          value={draft.fileNo}
          onChange={(value) => setField("fileNo", value)}
        />
        <div className="grid gap-2">
          <Label htmlFor="client-status">Status</Label>
          <Select
            value={draft.status}
            onValueChange={(next) => setField("status", next as FilingStatus)}
          >
            <SelectTrigger id="client-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FILING_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </FormSection>

      <FormSection title="Type & constitution">
        <div className="grid gap-2">
          <Label htmlFor="client-type">Type</Label>
          <EnumSelect
            id="client-type"
            value={draft.type}
            options={CLIENT_TYPES}
            onChange={(value) => setField("type", value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="client-constitution">Constitution</Label>
          <EnumSelect
            id="client-constitution"
            value={draft.constitution}
            options={CONSTITUTIONS}
            onChange={(value) => setField("constitution", value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="client-sip-mode">SIP mode</Label>
          <EnumSelect
            id="client-sip-mode"
            value={draft.sipMode}
            options={SIP_MODES}
            onChange={(value) => setField("sipMode", value)}
          />
        </div>
      </FormSection>

      <FormSection title="Client details">
        <div className="grid gap-2">
          <Label htmlFor="client-name">Client name *</Label>
          <Input
            id="client-name"
            value={draft.clientName}
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? "client-name-error" : undefined}
            onChange={(event) => {
              setField("clientName", event.target.value);
              if (nameError) setNameError(null);
            }}
          />
          {nameError && (
            <p id="client-name-error" role="alert" className="text-xs font-medium text-destructive">
              {nameError}
            </p>
          )}
        </div>
        <TextField
          id="client-trade-name"
          label="Trade name"
          value={draft.tradeName}
          onChange={(value) => setField("tradeName", value)}
        />
        <TextField
          id="client-father-name"
          label="Father's name"
          value={draft.fatherName}
          onChange={(value) => setField("fatherName", value)}
        />
        <div className="grid gap-2">
          <Label htmlFor="client-residential-status">Residential status</Label>
          <EnumSelect
            id="client-residential-status"
            value={draft.residentialStatus}
            options={
              draft.residentialStatus === "" ||
              (RESIDENTIAL_STATUSES as readonly string[]).includes(draft.residentialStatus)
                ? RESIDENTIAL_STATUSES
                : [draft.residentialStatus, ...RESIDENTIAL_STATUSES]
            }
            onChange={(value) => setField("residentialStatus", value)}
          />
        </div>
        <TextField
          id="client-anniversary"
          label="Anniversary date"
          type="date"
          value={draft.anniversaryDate}
          onChange={(value) => setField("anniversaryDate", value)}
        />
        <div className="grid gap-2 sm:col-span-2">
          <Label htmlFor="client-address">Address</Label>
          <Textarea
            id="client-address"
            rows={3}
            value={draft.address}
            onChange={(event) => setField("address", event.target.value)}
          />
        </div>
      </FormSection>

      <FormSection title="KYC & tax IDs">
        <TextField
          id="client-dob"
          label="Date of birth"
          type="date"
          value={draft.dateOfBirth}
          onChange={(value) => setField("dateOfBirth", value)}
        />
        <TextField
          id="client-aadhaar"
          label="Aadhaar no"
          value={draft.aadhaarNo}
          onChange={(value) => setField("aadhaarNo", value)}
        />
        <TextField
          id="client-pan"
          label="PAN no"
          value={draft.panNo}
          onChange={(value) => setField("panNo", value)}
        />
        <TextField
          id="client-it-password"
          label="IT password"
          value={draft.itPassword}
          onChange={(value) => setField("itPassword", value)}
        />
        <TextField
          id="client-tan"
          label="TAN"
          value={draft.tan}
          onChange={(value) => setField("tan", value)}
        />
      </FormSection>

      <FormSection title="GST">
        <TextField
          id="client-gst-no"
          label="GST no"
          value={draft.gstNo}
          onChange={(value) => setField("gstNo", value)}
        />
        <TextField
          id="client-gst-user-name"
          label="GST user name"
          value={draft.gstUserName}
          onChange={(value) => setField("gstUserName", value)}
        />
        <TextField
          id="client-gst-password"
          label="GST password"
          value={draft.gstPassword}
          onChange={(value) => setField("gstPassword", value)}
        />
      </FormSection>

      <FormSection title="Contact">
        <TextField
          id="client-mobile"
          label="Mobile no"
          value={draft.mobileNo}
          onChange={(value) => setField("mobileNo", value)}
        />
        <TextField
          id="client-email"
          label="Email ID"
          type="email"
          value={draft.emailId}
          onChange={(value) => setField("emailId", value)}
        />
      </FormSection>

      <FormSection title="Banks">
        <BankListEditor banks={draft.banks} onChange={(banks) => setField("banks", banks)} />
      </FormSection>

      <FormSection title="Vehicles">
        <StringListEditor
          idPrefix="client-two-wheeler"
          label="Two wheeler numbers"
          itemLabel="Two wheeler number"
          items={draft.twoWheelers}
          placeholder="Two wheeler number"
          onChange={(items) => setField("twoWheelers", items)}
        />
        <StringListEditor
          idPrefix="client-four-wheeler"
          label="Four wheeler numbers"
          itemLabel="Four wheeler number"
          items={draft.fourWheelers}
          placeholder="Four wheeler number"
          onChange={(items) => setField("fourWheelers", items)}
        />
        <StringListEditor
          idPrefix="client-other-vehicle"
          label="Other vehicle numbers"
          hint="(bus, dumper, trailer etc.)"
          itemLabel="Other vehicle number"
          items={draft.otherVehicles}
          placeholder="Other vehicle number"
          onChange={(items) => setField("otherVehicles", items)}
        />
      </FormSection>

      <FormSection title="Property & insurance">
        <StringListEditor
          idPrefix="client-property"
          label="Property values"
          itemLabel="Property value"
          items={draft.properties}
          placeholder="Value of property"
          onChange={(items) => setField("properties", items)}
        />
        <StringListEditor
          idPrefix="client-insurance"
          label="Insurance names"
          itemLabel="Insurance name"
          items={draft.insurances}
          placeholder="Name of insurance"
          onChange={(items) => setField("insurances", items)}
        />
      </FormSection>

      <FormSection title="Investments">
        <TextField
          id="client-mutual-fund-value"
          label="Mutual fund value"
          value={draft.mutualFundValue}
          onChange={(value) => setField("mutualFundValue", value)}
        />
        <TextField
          id="client-sip-value"
          label="SIP value"
          value={draft.sipValue}
          onChange={(value) => setField("sipValue", value)}
        />
      </FormSection>

      {submitError && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {submitError}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
        <Button type="button" variant="outline" onClick={onClose} disabled={saveMutation.isPending}>
          Cancel
        </Button>
        <Button type="submit" variant="corporate" disabled={saveMutation.isPending}>
          {mode === "edit" ? <Save aria-hidden="true" /> : <UserPlus aria-hidden="true" />}
          {saveMutation.isPending ? "Saving…" : mode === "edit" ? "Save changes" : "Add client"}
        </Button>
      </div>
    </form>
  );
}
