import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronDown,
  CircleHelp,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  HandCoins,
  HeartPulse,
  Home,
  IndianRupee,
  Landmark,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Upload,
  Users,
  Wallet,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { DEMO_CLIENTS, mapClientRow, type TaxClient } from "@/lib/tax-data";
import { canAccessClient, canAccessWorkbooks, canUploadClientExcel, type TaxRole } from "@/lib/tax-permissions";

type MainView = "overview" | "clients" | "workbooks";
type Workbook = {
  id: string;
  filename: string;
  storage_path: string;
  file_size: number;
  content_type: string;
  uploaded_by: string;
  uploaded_at: string;
};

const WORKBOOK_BUCKET = "daily-workbooks";
const CLIENT_EXCEL_BUCKET = "client-excel-uploads";
const MAX_WORKBOOK_BYTES = 25 * 1024 * 1024;
const FILING_STATUSES = ["Not started", "In progress", "Ready for review", "Filed"];

function clientExcelContentType(filename: string): string | null {
  const extension = filename.split(".").pop()?.toLowerCase();
  const contentTypes: Record<string, string> = {
    xls: "application/vnd.ms-excel",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    xlsm: "application/vnd.ms-excel.sheet.macroenabled.12",
    xlsb: "application/vnd.ms-excel.sheet.binary.macroenabled.12",
    csv: "text/csv",
  };
  return extension ? contentTypes[extension] ?? null : null;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(
    new Date(value),
  );
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function errorText(error: { message: string } | null | undefined) {
  return error?.message || "Something went wrong. Please try again.";
}

function StatusBadge({ status }: { status: string }) {
  const classes =
    status === "Filed"
      ? "border-transparent bg-positive/15 text-positive"
      : status === "Ready for review"
        ? "border-transparent bg-accent text-accent-foreground"
        : status === "In progress"
          ? "border-transparent bg-primary/10 text-primary"
          : "border-transparent bg-secondary text-secondary-foreground";

  return <Badge variant="outline" className={classes}>{status}</Badge>;
}

function BrandMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div
        aria-hidden="true"
        className={`grid size-10 place-items-center rounded-lg font-semibold ${
          inverse ? "bg-sidebar-primary text-sidebar-primary-foreground" : "bg-primary text-primary-foreground"
        }`}
      >
        I
      </div>
      <div className="min-w-0">
        <p className={`break-words text-sm font-semibold leading-tight ${inverse ? "text-sidebar-foreground" : "text-foreground"}`}>
          Arindam Maitra Tax Consultency
        </p>
        <p className={`mt-1 text-xs ${inverse ? "text-sidebar-foreground/65" : "text-muted-foreground"}`}>
          Tax office
        </p>
      </div>
    </div>
  );
}

function SignInScreen({
  onDemo,
}: {
  onDemo: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (signInError) setError("We couldn't sign you in. Check your email and password, then try again.");
  }

  return (
    <main className="min-h-svh bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_440px]">
      <section className="order-2 hidden min-h-svh flex-col justify-between border-r border-border px-8 py-8 lg:flex xl:px-14">
        <BrandMark />
        <div className="mx-auto w-full max-w-3xl py-14">
          <div className="mb-8 flex items-end justify-between gap-5">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary">Sample workspace</p>
              <h1 className="text-3xl font-semibold text-foreground">Tax year 2026–27</h1>
              <p className="mt-2 text-sm text-muted-foreground">Fictional client records · read-only preview</p>
            </div>
            <Button variant="outline" onClick={onDemo} className="shrink-0">
              Open preview <ArrowRight aria-hidden="true" />
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <PreviewMetric label="Clients" value="05" icon={<Users aria-hidden="true" />} />
            <PreviewMetric label="In progress" value="02" icon={<FileText aria-hidden="true" />} />
            <PreviewMetric label="Ready to review" value="01" icon={<Check aria-hidden="true" />} />
          </div>
          <div className="mt-6 overflow-hidden rounded-lg border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h2 className="font-semibold text-foreground">Recent clients</h2>
                <p className="mt-1 text-xs text-muted-foreground">Latest activity across the office</p>
              </div>
              <FolderOpen className="size-5 text-primary" aria-hidden="true" />
            </div>
            <div className="divide-y divide-border">
              {DEMO_CLIENTS.slice(0, 4).map((client) => (
                <div key={client.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{client.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{client.clientType} · {client.pan}</p>
                  </div>
                  <StatusBadge status={client.filingStatus} />
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Private staff access · Lovable Cloud</p>
      </section>

      <section className="order-1 flex min-h-svh flex-col justify-between px-5 py-6 sm:px-9 lg:order-2 lg:px-12 lg:py-10">
        <div className="lg:hidden"><BrandMark /></div>
        <div className="mx-auto w-full max-w-sm py-12 lg:py-0">
          <div className="mb-8 hidden lg:block"><BrandMark /></div>
          <p className="mb-2 text-sm font-medium text-primary">Staff workspace</p>
          <h1 className="text-3xl font-semibold tracking-normal text-foreground">Welcome back</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in with your office account to open client records.</p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <label htmlFor="staff-email" className="text-sm font-medium text-foreground">Work email</label>
              <Input
                id="staff-email"
                type="email"
                autoComplete="username"
                placeholder="you@office.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="staff-password" className="text-sm font-medium text-foreground">Password</label>
              <Input
                id="staff-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
            {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
            <Button type="submit" className="h-11 w-full" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
              {!busy ? <ArrowRight aria-hidden="true" /> : null}
            </Button>
          </form>
          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            <span>or preview</span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <Button variant="outline" className="h-11 w-full" onClick={onDemo}>
            Explore sample workspace
          </Button>
          <div className="mt-7 flex items-start gap-3 rounded-lg border border-border bg-muted/60 p-4">
            <LockKeyhole className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <p className="text-xs leading-5 text-muted-foreground">
              Staff accounts are added by the office owner. Ask your administrator if you need access.
            </p>
          </div>
        </div>
        <p className="text-center text-xs text-muted-foreground lg:text-left">Arindam Maitra Tax Consultency</p>
      </section>
    </main>
  );
}

function PreviewMetric({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-xs">{label}</span>
        {icon}
      </div>
      <p className="mt-3 text-2xl font-semibold text-foreground">{value}</p>
    </div>
  );
}

function LoadingScreen() {
  return (
    <main className="grid min-h-svh place-items-center bg-background px-5">
      <div className="text-center">
        <BrandMark />
        <p className="mt-5 text-sm text-muted-foreground">Opening your office workspace…</p>
      </div>
    </main>
  );
}

function AccessSetup({
  userEmail,
  busy,
  error,
  onAdmin,
  onEmployee,
  onSignOut,
}: {
  userEmail: string;
  busy: boolean;
  error: string;
  onAdmin: () => void;
  onEmployee: () => void;
  onSignOut: () => void;
}) {
  return (
    <main className="grid min-h-svh place-items-center bg-background px-5 py-10">
      <Card className="w-full max-w-lg rounded-lg border-border p-7 shadow-none sm:p-9">
        <BrandMark />
        <div className="mt-9">
          <div className="mb-4 grid size-11 place-items-center rounded-lg bg-accent text-accent-foreground">
            <ShieldCheck aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-primary">Account verified</p>
          <h1 className="mt-2 text-2xl font-semibold text-foreground">Choose your office access</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Signed in as <span className="font-medium text-foreground">{userEmail}</span>. The first invited account can set up the office administrator; other invited accounts can join as employees.
          </p>
        </div>
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <Button variant="outline" className="h-auto min-h-24 justify-start whitespace-normal p-4 text-left" disabled={busy} onClick={onAdmin}>
            <div>
              <ShieldCheck className="mb-2 size-5 text-primary" aria-hidden="true" />
              <span className="block">Set up as administrator</span>
            </div>
          </Button>
          <Button variant="outline" className="h-auto min-h-24 justify-start whitespace-normal p-4 text-left" disabled={busy} onClick={onEmployee}>
            <div>
              <Users className="mb-2 size-5 text-primary" aria-hidden="true" />
              <span className="block">Join as employee</span>
            </div>
          </Button>
        </div>
        {busy ? <p className="mt-4 text-sm text-muted-foreground">Setting up access…</p> : null}
        {error ? <p role="alert" className="mt-4 text-sm text-destructive">{error}</p> : null}
        <div className="mt-7 flex items-center justify-between border-t border-border pt-5">
          <p className="text-xs text-muted-foreground">Choose the role issued by your office.</p>
          <Button variant="ghost" size="sm" onClick={onSignOut}>Sign out</Button>
        </div>
      </Card>
    </main>
  );
}

function TaxOfficeApp() {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [role, setRole] = useState<TaxRole | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [roleBusy, setRoleBusy] = useState(false);
  const [roleError, setRoleError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [clients, setClients] = useState<TaxClient[]>([]);
  const [workbooks, setWorkbooks] = useState<Workbook[]>([]);
  const [activeView, setActiveView] = useState<MainView>("overview");
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [demoMode, setDemoMode] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const loadWorkspace = useCallback(async (userId: string) => {
    setWorkspaceLoading(true);
    setRoleError("");
    const { data: roleRow, error: roleFetchError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();

    if (roleFetchError) {
      setRoleError("Your access could not be checked. Please refresh and try again.");
      setRole(null);
      setWorkspaceLoading(false);
      return;
    }

    const nextRole = roleRow?.role === "admin" || roleRow?.role === "employee" ? roleRow.role : null;
    setRole(nextRole);
    if (!nextRole) {
      setClients([]);
      setWorkbooks([]);
      setWorkspaceLoading(false);
      return;
    }

    const { data: clientRows, error: clientError } = await supabase
      .from("clients")
      .select("*")
      .order("updated_at", { ascending: false });
    if (clientError) {
      setRoleError("Client records could not be loaded. Please refresh and try again.");
      setClients([]);
    } else {
      setClients((clientRows ?? []).map(mapClientRow));
    }

    if (nextRole === "admin") {
      const { data: workbookRows, error: workbookError } = await supabase
        .from("workbooks")
        .select("*")
        .order("uploaded_at", { ascending: false });
      if (workbookError) {
        setFeedback("The client register is ready, but daily workbooks could not be loaded.");
        setWorkbooks([]);
      } else {
        setWorkbooks((workbookRows ?? []) as Workbook[]);
      }
    } else {
      setWorkbooks([]);
    }
    setWorkspaceLoading(false);
  }, []);

  useEffect(() => {
    let active = true;

    void supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      if (error) setFeedback("Your session could not be checked. Sign in again to continue.");
      setUser(data.user ? { id: data.user.id, email: data.user.email ?? "" } : null);
      setAuthReady(true);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      const nextUser = session?.user;
      setUser(nextUser ? { id: nextUser.id, email: nextUser.email ?? "" } : null);
      if (!nextUser) {
        setRole(null);
        setClients([]);
        setWorkbooks([]);
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (user) void loadWorkspace(user.id);
    else {
      setRole(null);
      setClients([]);
      setWorkbooks([]);
    }
  }, [user, loadWorkspace]);

  const visibleClients = useMemo(
    () => clients.filter((client) => canAccessClient(role, user?.id ?? null, client.assignedTo)),
    [clients, role, user?.id],
  );

  const matchingClients = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    if (!normalizedSearch) return visibleClients;
    return visibleClients.filter((client) =>
      `${client.name} ${client.pan} ${client.clientType} ${client.contactEmail}`
        .toLocaleLowerCase()
        .includes(normalizedSearch),
    );
  }, [search, visibleClients]);

  async function setupAdmin() {
    setRoleBusy(true);
    setRoleError("");
    const { data, error } = await supabase.rpc("bootstrap_first_admin");
    setRoleBusy(false);
    if (error) {
      setRoleError("Administrator setup failed. Please try again or ask the office owner for help.");
      return;
    }
    if (!data) {
      setRoleError("An administrator is already set up. Join as an employee or contact your office owner.");
      return;
    }
    if (user) await loadWorkspace(user.id);
  }

  async function joinAsEmployee() {
    if (!user) return;
    setRoleBusy(true);
    setRoleError("");
    const { error } = await supabase.from("user_roles").insert({ user_id: user.id, role: "employee" });
    setRoleBusy(false);
    if (error) {
      setRoleError("Employee access could not be added. Ask the office owner to check this account.");
      return;
    }
    await loadWorkspace(user.id);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSelectedClientId(null);
    setActiveView("overview");
    setFeedback("");
  }

  async function addClient(values: {
    name: string;
    pan: string;
    clientType: string;
    contactEmail: string;
    contactPhone: string;
  }) {
    if (!user) return null;
    const { data, error } = await supabase
      .from("clients")
      .insert({
        name: values.name.trim(),
        pan: values.pan.trim() || null,
        client_type: values.clientType,
        contact_email: values.contactEmail.trim(),
        contact_phone: values.contactPhone.trim(),
        assigned_to: user.id,
        created_by: user.id,
      })
      .select("*")
      .single();

    if (error || !data) {
      setFeedback(error?.code === "23505" ? "That PAN is already in the client register." : "The client could not be saved. Check the details and try again.");
      return null;
    }

    const created = mapClientRow(data);
    setClients((current) => [created, ...current]);
    setFeedback("Client added to your register.");
    setSelectedClientId(created.id);
    setActiveView("overview");
    return created;
  }

  async function saveClient(draft: TaxClient) {
    if (!user) return null;
    const { data, error } = await supabase
      .from("clients")
      .update({
        name: draft.name.trim(),
        pan: draft.pan.trim() || null,
        client_type: draft.clientType,
        contact_phone: draft.contactPhone.trim(),
        contact_email: draft.contactEmail.trim(),
        tax_year: draft.taxYear.trim(),
        filing_status: draft.filingStatus,
        annual_income: Math.max(0, Number(draft.annualIncome) || 0),
        loans: draft.loans,
        properties: draft.properties,
        family_details: draft.familyDetails,
        business_details: draft.businessDetails,
        insurance: draft.insurance,
        debts: draft.debts,
        assigned_to: draft.assignedTo ?? user.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", draft.id)
      .select("*")
      .single();

    if (error || !data) {
      setFeedback(error?.code === "23505" ? "That PAN is already linked to another client." : "The client details could not be saved. Please try again.");
      return null;
    }
    const updated = mapClientRow(data);
    setClients((current) => current.map((client) => client.id === updated.id ? updated : client));
    setFeedback("Client details saved.");
    return updated;
  }

  async function uploadWorkbook(file: File) {
    if (!user || !canAccessWorkbooks(role)) return;
    if (file.size > MAX_WORKBOOK_BYTES) {
      setFeedback("Choose a workbook smaller than 25 MB.");
      return;
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `${user.id}/${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage.from(WORKBOOK_BUCKET).upload(storagePath, file, {
      cacheControl: "3600",
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });
    if (uploadError) {
      setFeedback("The workbook could not be uploaded. Check the file type and size.");
      return;
    }

    const { data, error: recordError } = await supabase
      .from("workbooks")
      .insert({
        filename: file.name,
        storage_path: storagePath,
        file_size: file.size,
        content_type: file.type,
        uploaded_by: user.id,
      })
      .select("*")
      .single();

    if (recordError || !data) {
      await supabase.storage.from(WORKBOOK_BUCKET).remove([storagePath]);
      setFeedback("The file was uploaded but its record could not be saved. Please try again.");
      return;
    }
    setWorkbooks((current) => [data as Workbook, ...current]);
    setFeedback("Daily workbook uploaded.");
  }

  async function uploadClientExcel(clientId: string, file: File): Promise<string | null> {
    if (!user || !canUploadClientExcel(role, demoMode)) return "Uploads are available to signed-in staff only.";
    const contentType = clientExcelContentType(file.name);
    if (!contentType) return "Choose an Excel file (.xls, .xlsx, .xlsm, .xlsb, or .csv).";
    if (file.size > MAX_WORKBOOK_BYTES) return "Excel uploads must be 25 MB or smaller.";

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `${clientId}/${user.id}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from(CLIENT_EXCEL_BUCKET).upload(storagePath, file, {
      cacheControl: "3600",
      contentType,
      upsert: false,
    });
    return error ? "The file could not be uploaded. Check your client access and try again." : null;
  }

  async function downloadWorkbook(workbook: Workbook) {
    const { data, error } = await supabase.storage.from(WORKBOOK_BUCKET).createSignedUrl(workbook.storage_path, 60);
    if (error || !data?.signedUrl) {
      setFeedback("This workbook could not be opened. Please try again.");
      return;
    }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function deleteWorkbook(workbook: Workbook) {
    const { error: fileError } = await supabase.storage.from(WORKBOOK_BUCKET).remove([workbook.storage_path]);
    if (fileError) {
      setFeedback("The workbook file could not be removed.");
      return;
    }
    const { error: rowError } = await supabase.from("workbooks").delete().eq("id", workbook.id);
    if (rowError) {
      setFeedback("The file was removed, but its list entry could not be cleared.");
      return;
    }
    setWorkbooks((current) => current.filter((item) => item.id !== workbook.id));
    setFeedback("Workbook removed.");
  }

  if (!authReady || (user && workspaceLoading)) return <LoadingScreen />;
  if (demoMode) {
    return (
      <WorkspaceShell
        userEmail="Sample workspace"
        role="employee"
        clients={DEMO_CLIENTS}
        workbooks={[]}
        activeView={activeView === "workbooks" ? "overview" : activeView}
        selectedClientId={selectedClientId}
        search={search}
        feedback=""
        isDemo
        onExitDemo={() => {
          setDemoMode(false);
          setSelectedClientId(null);
          setActiveView("overview");
          setSearch("");
        }}
        onViewChange={setActiveView}
        onOpenClient={setSelectedClientId}
        onBackToList={() => setSelectedClientId(null)}
        onSearchChange={setSearch}
        onAddClient={async () => null}
        onSaveClient={async () => null}
        onUploadWorkbook={async () => undefined}
        onUploadClientExcel={async () => "Uploads are disabled in the sample workspace."}
        onDownloadWorkbook={async () => undefined}
        onDeleteWorkbook={async () => undefined}
        onSignOut={() => setDemoMode(false)}
      />
    );
  }
  if (!user) return <SignInScreen onDemo={() => setDemoMode(true)} />;
  if (!role) {
    return (
      <AccessSetup
        userEmail={user.email}
        busy={roleBusy}
        error={roleError}
        onAdmin={() => void setupAdmin()}
        onEmployee={() => void joinAsEmployee()}
        onSignOut={() => void signOut()}
      />
    );
  }

  return (
    <WorkspaceShell
      userEmail={user.email}
      role={role}
      clients={visibleClients}
      workbooks={workbooks}
      activeView={activeView}
      selectedClientId={selectedClientId}
      search={search}
      feedback={feedback}
      isDemo={false}
      onExitDemo={() => undefined}
      onViewChange={(nextView) => {
        setActiveView(nextView);
        setSelectedClientId(null);
        setMobileNavOpen(false);
      }}
      onOpenClient={(id) => setSelectedClientId(id)}
      onBackToList={() => setSelectedClientId(null)}
      onSearchChange={setSearch}
      onAddClient={addClient}
      onSaveClient={saveClient}
      onUploadWorkbook={uploadWorkbook}
      onDownloadWorkbook={downloadWorkbook}
      onDeleteWorkbook={deleteWorkbook}
      onUploadClientExcel={uploadClientExcel}
      onSignOut={() => void signOut()}
      mobileNavOpen={mobileNavOpen}
      onMobileNavToggle={() => setMobileNavOpen((open) => !open)}
      matchingClients={matchingClients}
    />
  );
}

function WorkspaceShell({
  userEmail,
  role,
  clients,
  workbooks,
  activeView,
  selectedClientId,
  search,
  feedback,
  isDemo,
  onExitDemo,
  onViewChange,
  onOpenClient,
  onBackToList,
  onSearchChange,
  onAddClient,
  onSaveClient,
  onUploadWorkbook,
  onUploadClientExcel,
  onDownloadWorkbook,
  onDeleteWorkbook,
  onSignOut,
  mobileNavOpen = false,
  onMobileNavToggle = () => undefined,
  matchingClients = clients,
}: {
  userEmail: string;
  role: TaxRole;
  clients: TaxClient[];
  workbooks: Workbook[];
  activeView: MainView;
  selectedClientId: string | null;
  search: string;
  feedback: string;
  isDemo: boolean;
  onExitDemo: () => void;
  onViewChange: (view: MainView) => void;
  onOpenClient: (id: string) => void;
  onBackToList: () => void;
  onSearchChange: (query: string) => void;
  onAddClient: (values: { name: string; pan: string; clientType: string; contactEmail: string; contactPhone: string }) => Promise<TaxClient | null>;
  onSaveClient: (client: TaxClient) => Promise<TaxClient | null>;
  onUploadWorkbook: (file: File) => Promise<void>;
  onUploadClientExcel: (clientId: string, file: File) => Promise<string | null>;
  onDownloadWorkbook: (workbook: Workbook) => Promise<void>;
  onDeleteWorkbook: (workbook: Workbook) => Promise<void>;
  onSignOut: () => void;
  mobileNavOpen?: boolean;
  onMobileNavToggle?: () => void;
  matchingClients?: TaxClient[];
}) {
  const selectedClient = selectedClientId ? clients.find((client) => client.id === selectedClientId) ?? null : null;
  const isWorkbookView = activeView === "workbooks" && canAccessWorkbooks(role) && !isDemo;
  const showClientList = activeView === "clients" || (activeView === "overview" && !selectedClient);

  function navButton(view: MainView, label: string, icon: React.ReactNode, compact = false) {
    if (view === "workbooks" && (!canAccessWorkbooks(role) || isDemo)) return null;
    const isActive = view === activeView && !selectedClient;
    return (
      <Button
        key={view}
        variant="ghost"
        className={compact
          ? `h-10 min-w-0 flex-1 justify-center gap-1 rounded-md border-b-2 px-1 text-foreground hover:bg-accent hover:text-accent-foreground ${
              isActive ? "border-primary bg-primary/10 text-primary" : "border-transparent"
            }`
          : `h-10 w-full justify-start rounded-md px-3 text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground ${
              isActive ? "border-l-2 border-sidebar-primary bg-sidebar-accent text-sidebar-accent-foreground" : "border-l-2 border-transparent"
            }`}
        onClick={() => onViewChange(view)}
      >
        {icon}<span>{label}</span>
      </Button>
    );
  }

  return (
    <div className="min-h-svh bg-background md:grid md:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="hidden min-h-svh flex-col bg-sidebar px-4 py-5 text-sidebar-foreground md:flex">
        <div className="px-2"><BrandMark inverse /></div>
        <div className="mt-10 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-sidebar-foreground/55">Office</div>
        <nav aria-label="Main navigation" className="mt-3 space-y-1">
          {navButton("overview", "Overview", <LayoutDashboard aria-hidden="true" />)}
          {navButton("clients", "Clients", <Users aria-hidden="true" />)}
          {navButton("workbooks", "Daily workbooks", <FileSpreadsheet aria-hidden="true" />)}
        </nav>
        <div className="mt-auto rounded-lg border border-sidebar-border bg-sidebar-accent/70 p-4">
          <div className="flex items-center gap-2 text-sidebar-primary">
            <ShieldCheck className="size-4" aria-hidden="true" />
            <span className="text-xs font-medium">Private workspace</span>
          </div>
          <p className="mt-2 text-xs leading-5 text-sidebar-foreground/65">Client access follows your office role.</p>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 border-b border-border bg-background/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-9">
          <div className="flex min-h-11 items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="md:hidden"><BrandMark /></div>
              <div className="hidden min-w-0 md:block">
                <p className="text-xs text-muted-foreground">Arindam Maitra Tax Consultency</p>
                <h1 className="truncate text-base font-semibold text-foreground">
                  {selectedClient ? selectedClient.name : isWorkbookView ? "Daily workbooks" : activeView === "clients" ? "Client register" : "Office overview"}
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              {!selectedClient && !isWorkbookView ? (
                <div className="relative hidden w-52 sm:block lg:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <Input
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Search clients"
                    aria-label="Search clients"
                    className="h-9 pl-9"
                  />
                </div>
              ) : null}
              <div className="hidden min-w-0 text-right sm:block">
                <p className="max-w-48 truncate text-xs font-medium text-foreground">{userEmail || "Sample workspace"}</p>
                <p className="mt-1 text-[11px] capitalize text-muted-foreground">{isDemo ? "Preview" : role}</p>
              </div>
              {isDemo ? (
                <Button size="sm" variant="outline" onClick={onExitDemo}>Sign in</Button>
              ) : (
                <Button variant="ghost" size="icon" title="Sign out" aria-label="Sign out" onClick={onSignOut}>
                  <LogOut aria-hidden="true" />
                </Button>
              )}
            </div>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto md:hidden">
            {navButton("overview", "Overview", <LayoutDashboard aria-hidden="true" />, true)}
            {navButton("clients", "Clients", <Users aria-hidden="true" />, true)}
            {navButton("workbooks", "Workbooks", <FileSpreadsheet aria-hidden="true" />, true)}
          </div>
          {mobileNavOpen ? <div className="sr-only">Navigation expanded</div> : null}
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-9">
          {isDemo ? (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/40 bg-accent/70 px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-accent-foreground">
                <CircleHelp className="size-4 shrink-0" aria-hidden="true" />
                <span>Sample records only · changes and uploads are disabled.</span>
              </div>
              <Button size="sm" variant="outline" onClick={onExitDemo}>Return to sign in</Button>
            </div>
          ) : null}
          {feedback ? (
            <div role="status" className="mb-5 flex items-start justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm text-foreground">
              <span>{feedback}</span>
              <Button variant="ghost" size="icon" title="Dismiss message" aria-label="Dismiss message" onClick={() => undefined}>
                <X aria-hidden="true" />
              </Button>
            </div>
          ) : null}

          {selectedClient ? (
            <ClientDetail
              client={selectedClient}
              readOnly={isDemo}
              onBack={onBackToList}
              onSave={onSaveClient}
            />
          ) : isWorkbookView ? (
            <WorkbookLibrary
              workbooks={workbooks}
              onUpload={onUploadWorkbook}
              onDownload={onDownloadWorkbook}
              onDelete={onDeleteWorkbook}
            />
          ) : showClientList ? (
            <ClientRegister
              clients={matchingClients}
              totalCount={clients.length}
              query={search}
              readOnly={isDemo}
              role={role}
              isOverview={activeView === "overview"}
              onQueryChange={onSearchChange}
              onOpenClient={onOpenClient}
              onAddClient={onAddClient}
              onUploadExcel={onUploadClientExcel}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}

function ClientRegister({
  clients,
  totalCount,
  query,
  readOnly,
  role,
  isOverview,
  onQueryChange,
  onOpenClient,
  onAddClient,
  onUploadExcel,
}: {
  clients: TaxClient[];
  totalCount: number;
  query: string;
  readOnly: boolean;
  role: TaxRole;
  isOverview: boolean;
  onQueryChange: (query: string) => void;
  onOpenClient: (id: string) => void;
  onAddClient: (values: { name: string; pan: string; clientType: string; contactEmail: string; contactPhone: string }) => Promise<TaxClient | null>;
  onUploadExcel: (clientId: string, file: File) => Promise<string | null>;
}) {
  const [statusFilter, setStatusFilter] = useState("All clients");
  const [addOpen, setAddOpen] = useState(false);
  const filtered = statusFilter === "All clients" ? clients : clients.filter((client) => client.filingStatus === statusFilter);
  const activeCount = clients.filter((client) => client.filingStatus === "In progress").length;
  const reviewCount = clients.filter((client) => client.filingStatus === "Ready for review").length;
  const totalIncome = clients.reduce((sum, client) => sum + client.annualIncome, 0);

  return (
    <div className="space-y-7">
      {isOverview ? (
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary">Financial year 2026–27</p>
            <h2 className="mt-2 text-2xl font-semibold text-foreground sm:text-3xl">Office overview</h2>
            <p className="mt-2 text-sm text-muted-foreground">Your current client register and filing progress.</p>
          </div>
          {!readOnly ? <Button onClick={() => setAddOpen((open) => !open)}><Plus aria-hidden="true" /> Add client</Button> : null}
        </section>
      ) : (
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary">Financial year 2026–27</p>
            <h2 className="mt-2 text-2xl font-semibold text-foreground sm:text-3xl">Client register</h2>
            <p className="mt-2 text-sm text-muted-foreground">{totalCount} client{totalCount === 1 ? "" : "s"} in your workspace.</p>
          </div>
          {!readOnly ? <Button onClick={() => setAddOpen((open) => !open)}><Plus aria-hidden="true" /> Add client</Button> : null}
        </section>
      )}

      {isOverview ? (
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Office summary">
          <MetricCard label="Total clients" value={String(totalCount).padStart(2, "0")} icon={<Users aria-hidden="true" />} note="In your register" />
          <MetricCard label="In progress" value={String(activeCount).padStart(2, "0")} icon={<FileText aria-hidden="true" />} note="Returns being prepared" />
          <MetricCard label="Ready for review" value={String(reviewCount).padStart(2, "0")} icon={<Check aria-hidden="true" />} note="Awaiting final check" />
          <MetricCard label="Annual income" value={formatCurrency(totalIncome)} icon={<IndianRupee aria-hidden="true" />} note="Across visible clients" compact />
        </section>
      ) : null}

      {addOpen && !readOnly ? <AddClientForm onCancel={() => setAddOpen(false)} onAdd={async (values) => {
        const created = await onAddClient(values);
        if (created) setAddOpen(false);
      }} /> : null}

      <section className="border-t border-border pt-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">{isOverview ? "Recent clients" : "All clients"}</h3>
            <p className="mt-1 text-sm text-muted-foreground">Select a name to view and update client details.</p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <div className="relative min-w-0 flex-1 sm:hidden">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Search clients"
                aria-label="Search clients"
                className="h-9 pl-9"
              />
            </div>
            <label className="sr-only" htmlFor="client-status-filter">Filter by filing status</label>
            <select
              id="client-status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-9 max-w-44 rounded-md border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option>All clients</option>
              {FILING_STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-4 overflow-x-auto rounded-lg border border-border bg-card">
          {filtered.length === 0 ? (
            <div className="grid min-h-52 place-items-center px-6 py-10 text-center">
              <div>
                <div className="mx-auto grid size-11 place-items-center rounded-lg bg-secondary text-secondary-foreground"><Users aria-hidden="true" /></div>
                <h4 className="mt-4 font-semibold text-foreground">{totalCount === 0 ? "No client records yet" : "No matching clients"}</h4>
                <p className="mt-1 text-sm text-muted-foreground">{totalCount === 0 ? "Add a client to start your register." : "Try another search or filing status."}</p>
                {totalCount === 0 && !readOnly ? <Button className="mt-4" size="sm" onClick={() => setAddOpen(true)}><Plus aria-hidden="true" /> Add client</Button> : null}
              </div>
            </div>
          ) : (
            <Table className="min-w-[960px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">Client</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Tax year</TableHead>
                  <TableHead>Annual income</TableHead>
                  <TableHead>Filing status</TableHead>
                  <TableHead className="min-w-36">Upload Excel</TableHead>
                  <TableHead className="w-12 pr-5"><span className="sr-only">Open client</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((client) => (
                  <TableRow key={client.id} className="group">
                    <TableCell className="pl-5">
                      <Button variant="ghost" className="h-auto justify-start whitespace-normal px-0 py-1 text-left font-medium text-foreground hover:bg-transparent hover:text-primary" onClick={() => onOpenClient(client.id)}>
                        <span className="min-w-0">
                          <span className="block truncate">{client.name}</span>
                          <span className="mt-1 block font-mono text-xs text-muted-foreground">{client.pan || "PAN not added"}</span>
                        </span>
                      </Button>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{client.clientType}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{client.taxYear}</TableCell>
                    <TableCell className="font-medium text-foreground">{formatCurrency(client.annualIncome)}</TableCell>
                    <TableCell><StatusBadge status={client.filingStatus} /></TableCell>
                    <TableCell>
                      <ClientExcelUploadButton
                        client={client}
                        allowed={canUploadClientExcel(role, readOnly)}
                        onUpload={onUploadExcel}
                      />
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <Button variant="ghost" size="icon" title={`Open ${client.name}`} aria-label={`Open ${client.name}`} onClick={() => onOpenClient(client.id)}>
                        <ArrowRight aria-hidden="true" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Showing {filtered.length} of {totalCount} client{totalCount === 1 ? "" : "s"}</p>
      </section>
    </div>
  );
}

function ClientExcelUploadButton({
  client,
  allowed,
  onUpload,
}: {
  client: TaxClient;
  allowed: boolean;
  onUpload: (clientId: string, file: File) => Promise<string | null>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    input.value = "";
    setBusy(true);
    setMessage("");
    const error = await onUpload(client.id, file);
    setFailed(Boolean(error));
    setMessage(error ?? `Uploaded: ${file.name}`);
    setBusy(false);
  }

  return (
    <div className="flex min-w-36 flex-col items-start gap-1">
      <input
        ref={inputRef}
        type="file"
        accept=".xls,.xlsx,.xlsm,.xlsb,.csv"
        className="sr-only"
        aria-label={`Excel file for ${client.name}`}
        onChange={(event) => void handleFileChange(event)}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={!allowed || busy}
        onClick={() => inputRef.current?.click()}
      >
        <Upload aria-hidden="true" />
        {busy ? "Uploading…" : "Upload Excel"}
      </Button>
      {message ? (
        <span
          role={failed ? "alert" : "status"}
          className={`max-w-40 truncate text-xs ${failed ? "text-destructive" : "text-muted-foreground"}`}
          title={message}
        >
          {message}
        </span>
      ) : null}
    </div>
  );
}

function MetricCard({ label, value, icon, note, compact = false }: { label: string; value: string; icon: React.ReactNode; note: string; compact?: boolean }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="grid size-8 shrink-0 place-items-center rounded-md bg-secondary text-secondary-foreground">{icon}</span>
      </div>
      <p className={`mt-4 truncate font-semibold text-foreground ${compact ? "text-xl" : "text-2xl"}`}>{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{note}</p>
    </div>
  );
}

function AddClientForm({
  onCancel,
  onAdd,
}: {
  onCancel: () => void;
  onAdd: (values: { name: string; pan: string; clientType: string; contactEmail: string; contactPhone: string }) => Promise<void>;
}) {
  const [values, setValues] = useState({ name: "", pan: "", clientType: "Individual", contactEmail: "", contactPhone: "" });
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    await onAdd(values);
    setBusy(false);
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-border bg-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-foreground">New client</h3>
          <p className="mt-1 text-sm text-muted-foreground">The record will be assigned to your account.</p>
        </div>
        <Button type="button" variant="ghost" size="icon" title="Close new client form" aria-label="Close new client form" onClick={onCancel}><X aria-hidden="true" /></Button>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Client name" value={values.name} required onChange={(value) => setValues((current) => ({ ...current, name: value }))} />
        <Field label="PAN" value={values.pan} onChange={(value) => setValues((current) => ({ ...current, pan: value.toUpperCase() }))} />
        <Field label="Email" type="email" value={values.contactEmail} onChange={(value) => setValues((current) => ({ ...current, contactEmail: value }))} />
        <Field label="Phone" value={values.contactPhone} onChange={(value) => setValues((current) => ({ ...current, contactPhone: value }))} />
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground" htmlFor="new-client-type">Client category</label>
          <select id="new-client-type" value={values.clientType} onChange={(event) => setValues((current) => ({ ...current, clientType: event.target.value }))} className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
            <option>Individual</option>
            <option>Business</option>
            <option>Partnership</option>
            <option>Company</option>
          </select>
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Create client"}</Button>
      </div>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  disabled?: boolean;
}) {
  const id = `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className="min-w-0 space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">{label}</label>
      <Input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} required={required} disabled={disabled} />
    </div>
  );
}

function ClientDetail({
  client,
  readOnly,
  onBack,
  onSave,
}: {
  client: TaxClient;
  readOnly: boolean;
  onBack: () => void;
  onSave: (client: TaxClient) => Promise<TaxClient | null>;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(client);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setDraft(client);
    setEditing(false);
  }, [client]);

  async function handleSave() {
    if (!draft.name.trim()) {
      setMessage("Add a client name before saving.");
      return;
    }
    setSaving(true);
    const updated = await onSave(draft);
    setSaving(false);
    if (updated) {
      setDraft(updated);
      setEditing(false);
      setMessage("Saved just now");
    }
  }

  const updateField = (field: keyof TaxClient, value: string | number | string[]) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" className="-ml-2" onClick={onBack}><ArrowLeft aria-hidden="true" /> Back to clients</Button>
        {editing ? (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => { setDraft(client); setEditing(false); setMessage(""); }}>Cancel</Button>
            <Button onClick={() => void handleSave()} disabled={saving}>{saving ? "Saving…" : "Save changes"}<Check aria-hidden="true" /></Button>
          </div>
        ) : !readOnly ? (
          <Button variant="outline" onClick={() => { setEditing(true); setMessage(""); }}><Pencil aria-hidden="true" /> Edit details</Button>
        ) : null}
      </div>

      <section className="flex flex-wrap items-start justify-between gap-5 border-b border-border pb-6">
        <div className="flex min-w-0 items-start gap-4">
          <div className="grid size-12 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground">
            {client.clientType === "Business" || client.clientType === "Company" ? <Building2 aria-hidden="true" /> : <Users aria-hidden="true" />}
          </div>
          <div className="min-w-0">
            {editing ? (
              <div className="max-w-md"><Field label="Client name" value={draft.name} required onChange={(value) => updateField("name", value)} /></div>
            ) : (
              <h2 className="break-words text-2xl font-semibold text-foreground sm:text-3xl">{client.name}</h2>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="font-mono">{client.pan || "PAN not added"}</span>
              <span aria-hidden="true">·</span>
              <span>{client.clientType}</span>
              <span aria-hidden="true">·</span>
              <span>FY {client.taxYear}</span>
              {client.assignedTo === null && !client.demo ? <Badge variant="outline" className="border-warning/50 bg-accent/60 text-accent-foreground">Unassigned</Badge> : null}
            </div>
          </div>
        </div>
        {editing ? (
          <label className="space-y-2 text-sm font-medium text-foreground">
            Filing status
            <select value={draft.filingStatus} onChange={(event) => updateField("filingStatus", event.target.value)} className="block h-9 min-w-44 rounded-md border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
              {FILING_STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
        ) : <StatusBadge status={client.filingStatus} />}
      </section>

      {message ? <p role="status" className="text-sm text-muted-foreground">{message}</p> : null}

      <div className="grid gap-3 sm:grid-cols-3">
        <DetailSummary icon={<IndianRupee aria-hidden="true" />} label="Annual income" value={formatCurrency(client.annualIncome)} />
        <DetailSummary icon={<Phone aria-hidden="true" />} label="Contact number" value={client.contactPhone || "Not added"} />
        <DetailSummary icon={<Mail aria-hidden="true" />} label="Email address" value={client.contactEmail || "Not added"} />
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b border-border bg-transparent p-0">
          <TabsTrigger value="overview" className="rounded-t-md rounded-b-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none">Overview</TabsTrigger>
          <TabsTrigger value="income" className="rounded-t-md rounded-b-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none">Income</TabsTrigger>
          <TabsTrigger value="loans" className="rounded-t-md rounded-b-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none">Loans</TabsTrigger>
          <TabsTrigger value="property" className="rounded-t-md rounded-b-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none">Properties</TabsTrigger>
          <TabsTrigger value="family-business" className="rounded-t-md rounded-b-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none">Family & business</TabsTrigger>
          <TabsTrigger value="insurance-debts" className="rounded-t-md rounded-b-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none">Insurance & debts</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-5">
          <div className="grid gap-4 lg:grid-cols-2">
            <InfoPanel title="Client information" icon={<Users aria-hidden="true" />}>
              <div className="grid gap-4 sm:grid-cols-2">
                <DetailField label="Client category" value={draft.clientType} editing={editing} onChange={(value) => updateField("clientType", value)} />
                <DetailField label="PAN" value={draft.pan} editing={editing} onChange={(value) => updateField("pan", value.toUpperCase())} />
                <DetailField label="Phone" value={draft.contactPhone} editing={editing} onChange={(value) => updateField("contactPhone", value)} />
                <DetailField label="Email" value={draft.contactEmail} editing={editing} onChange={(value) => updateField("contactEmail", value)} type="email" />
              </div>
            </InfoPanel>
            <InfoPanel title="Filing snapshot" icon={<FileText aria-hidden="true" />}>
              <div className="grid gap-4 sm:grid-cols-2">
                <DetailField label="Tax year" value={draft.taxYear} editing={editing} onChange={(value) => updateField("taxYear", value)} />
                <div>
                  <p className="text-xs text-muted-foreground">Filing status</p>
                  <div className="mt-2"><StatusBadge status={client.filingStatus} /></div>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-muted-foreground">Last updated</p>
                  <p className="mt-2 text-sm font-medium text-foreground">{formatDate(client.updatedAt)}</p>
                </div>
              </div>
            </InfoPanel>
          </div>
        </TabsContent>
        <TabsContent value="income" className="mt-5">
          <InfoPanel title="Annual income" icon={<Wallet aria-hidden="true" />}>
            <DetailField label="Total annual income (₹)" value={String(draft.annualIncome)} editing={editing} onChange={(value) => updateField("annualIncome", Number(value) || 0)} type="number" />
          </InfoPanel>
        </TabsContent>
        <TabsContent value="loans" className="mt-5">
          <InfoPanel title="Loans and repayments" icon={<Landmark aria-hidden="true" />}>
            <ListDetail label="Loans" value={draft.loans} editing={editing} onChange={(value) => updateField("loans", value)} />
          </InfoPanel>
        </TabsContent>
        <TabsContent value="property" className="mt-5">
          <InfoPanel title="Property and assets" icon={<Home aria-hidden="true" />}>
            <ListDetail label="Properties" value={draft.properties} editing={editing} onChange={(value) => updateField("properties", value)} />
          </InfoPanel>
        </TabsContent>
        <TabsContent value="family-business" className="mt-5">
          <div className="grid gap-4 lg:grid-cols-2">
            <InfoPanel title="Family details" icon={<Users aria-hidden="true" />}>
              <TextDetail label="Family and dependants" value={draft.familyDetails} editing={editing} onChange={(value) => updateField("familyDetails", value)} />
            </InfoPanel>
            <InfoPanel title="Business details" icon={<BriefcaseBusiness aria-hidden="true" />}>
              <TextDetail label="Business and income notes" value={draft.businessDetails} editing={editing} onChange={(value) => updateField("businessDetails", value)} />
            </InfoPanel>
          </div>
        </TabsContent>
        <TabsContent value="insurance-debts" className="mt-5">
          <div className="grid gap-4 lg:grid-cols-2">
            <InfoPanel title="Insurance" icon={<HeartPulse aria-hidden="true" />}>
              <ListDetail label="Policies and cover" value={draft.insurance} editing={editing} onChange={(value) => updateField("insurance", value)} />
            </InfoPanel>
            <InfoPanel title="Debts" icon={<HandCoins aria-hidden="true" />}>
              <ListDetail label="Other debts and liabilities" value={draft.debts} editing={editing} onChange={(value) => updateField("debts", value)} />
            </InfoPanel>
          </div>
        </TabsContent>
      </Tabs>
      {editing && !readOnly ? <p className="text-xs text-muted-foreground">Unassigned records are assigned to you when saved.</p> : null}
    </div>
  );
}

function DetailSummary({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-lg border border-border bg-card p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-md bg-secondary text-secondary-foreground">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 truncate text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}

function InfoPanel({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-2">
        <span className="text-primary">{icon}</span>
        <h3 className="font-semibold text-foreground">{title}</h3>
      </div>
      {children}
    </section>
  );
}

function DetailField({
  label,
  value,
  editing,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  editing: boolean;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">{label}</p>
      {editing ? <Input className="mt-2" type={type} value={value} onChange={(event) => onChange(event.target.value)} /> : <p className="mt-2 break-words text-sm font-medium text-foreground">{value || "Not added"}</p>}
    </div>
  );
}

function TextDetail({
  label,
  value,
  editing,
  onChange,
}: {
  label: string;
  value: string;
  editing: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      {editing ? <Textarea className="mt-2 min-h-28" value={value} onChange={(event) => onChange(event.target.value)} placeholder="Add relevant details" /> : <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-foreground">{value || "No details recorded."}</p>}
    </div>
  );
}

function ListDetail({
  label,
  value,
  editing,
  onChange,
}: {
  label: string;
  value: string[];
  editing: boolean;
  onChange: (value: string[]) => void;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      {editing ? (
        <Textarea
          className="mt-2 min-h-32"
          value={value.join("\n")}
          onChange={(event) => onChange(event.target.value.split("\n").map((item) => item.trim()).filter(Boolean))}
          placeholder="Enter one item per line"
        />
      ) : value.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {value.map((item, index) => <li key={`${item}-${index}`} className="flex gap-2 text-sm leading-6 text-foreground"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" /><span>{item}</span></li>)}
        </ul>
      ) : <p className="mt-2 text-sm text-muted-foreground">No details recorded.</p>}
    </div>
  );
}

function WorkbookLibrary({
  workbooks,
  onUpload,
  onDownload,
  onDelete,
}: {
  workbooks: Workbook[];
  onUpload: (file: File) => Promise<void>;
  onDownload: (workbook: Workbook) => Promise<void>;
  onDelete: (workbook: Workbook) => Promise<void>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File | null) {
    if (!file) return;
    const extension = file.name.split(".").pop()?.toLocaleLowerCase();
    if (!extension || !["xlsx", "xls", "csv"].includes(extension)) return;
    setUploading(true);
    await onUpload(file);
    setUploading(false);
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">Administrator access</p>
          <h2 className="mt-2 text-2xl font-semibold text-foreground sm:text-3xl">Daily workbooks</h2>
          <p className="mt-2 text-sm text-muted-foreground">Private Excel and CSV files for daily office work.</p>
        </div>
        <Button onClick={() => inputRef.current?.click()} disabled={uploading}>
          <Upload aria-hidden="true" /> {uploading ? "Uploading…" : "Upload workbook"}
        </Button>
        <Input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="sr-only"
          aria-label="Choose an Excel or CSV workbook"
          onChange={(event) => {
            void handleFile(event.currentTarget.files?.item(0) ?? null);
            event.currentTarget.value = "";
          }}
        />
      </section>

      <section className="rounded-lg border border-dashed border-primary/35 bg-secondary/40 p-5 sm:p-7">
        <div className="flex flex-wrap items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-card text-primary"><FileSpreadsheet aria-hidden="true" /></span>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-foreground">Workbook storage</h3>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">Only office administrators can view, add, download, or remove files. Accepted formats: .xlsx, .xls, .csv · maximum 25 MB per file.</p>
          </div>
          <LockKeyhole className="size-5 shrink-0 text-primary" aria-hidden="true" />
        </div>
      </section>

      <section className="border-t border-border pt-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Uploaded files</h3>
            <p className="mt-1 text-sm text-muted-foreground">{workbooks.length} file{workbooks.length === 1 ? "" : "s"} stored</p>
          </div>
          <FileText className="size-5 text-muted-foreground" aria-hidden="true" />
        </div>
        <div className="mt-4 overflow-hidden rounded-lg border border-border bg-card">
          {workbooks.length === 0 ? (
            <div className="grid min-h-52 place-items-center px-6 py-10 text-center">
              <div>
                <div className="mx-auto grid size-11 place-items-center rounded-lg bg-secondary text-secondary-foreground"><Upload aria-hidden="true" /></div>
                <h4 className="mt-4 font-semibold text-foreground">No workbooks uploaded</h4>
                <p className="mt-1 text-sm text-muted-foreground">Your daily Excel and CSV files will appear here.</p>
              </div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">File</TableHead>
                  <TableHead>Uploaded</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead className="pr-5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workbooks.map((workbook) => (
                  <TableRow key={workbook.id}>
                    <TableCell className="pl-5">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-md bg-secondary text-secondary-foreground"><FileSpreadsheet aria-hidden="true" /></span>
                        <span className="min-w-0">
                          <span className="block max-w-xs truncate text-sm font-medium text-foreground">{workbook.filename}</span>
                          <span className="mt-1 block text-xs text-muted-foreground">{workbook.content_type || "Spreadsheet"}</span>
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(workbook.uploaded_at)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatFileSize(workbook.file_size)}</TableCell>
                    <TableCell className="pr-5 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" title={`Download ${workbook.filename}`} aria-label={`Download ${workbook.filename}`} onClick={() => void onDownload(workbook)}><ArrowDownToLine aria-hidden="true" /></Button>
                        <Button variant="ghost" size="icon" title={`Remove ${workbook.filename}`} aria-label={`Remove ${workbook.filename}`} onClick={() => void onDelete(workbook)}><X aria-hidden="true" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </section>
    </div>
  );
}

export { TaxOfficeApp };