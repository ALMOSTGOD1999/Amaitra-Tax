import { useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { CircleCheck, FileText, UserCheck, UserPlus, UserX, UsersRound } from "lucide-react";

import { ClientDetail } from "@/components/employee/client-detail";
import { ClientsView } from "@/components/employee/clients-view";
import { SpecialDatesCard } from "@/components/employee/special-dates-card";
import { CURRENT_FY, errorMessage } from "@/components/employee/client-helpers";
import { useClients } from "@/components/employee/use-clients";
import { EmployeeWorkspaceShell, type EmployeeView } from "@/components/employee/workspace-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getSessionFn, type Session } from "@/lib/auth";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/employee/")({
  beforeLoad: async () => {
    const session = await getSessionFn();
    if (!session || (session.role !== "employee" && session.role !== "admin")) {
      throw redirect({ to: "/login" });
    }
    return { session };
  },
  head: () =>
    pageHead(
      "Employee workspace",
      "Your assigned client records and workspace overview at Arindam Maitra Tax Consultancy.",
    ),
  component: EmployeeWorkspace,
});

function EmployeeWorkspace() {
  const { session } = Route.useRouteContext();
  const [activeView, setActiveView] = useState<EmployeeView>("overview");
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [pendingAdd, setPendingAdd] = useState(false);

  function handleViewChange(view: EmployeeView) {
    setActiveView(view);
    if (view !== "clients") {
      setSelectedClientId(null);
      setPendingAdd(false);
    }
  }

  function openClients(addClient: boolean) {
    setSelectedClientId(null);
    setPendingAdd(addClient);
    setActiveView("clients");
  }

  function openClient(clientId: string) {
    setSelectedClientId(clientId);
    setPendingAdd(false);
    setActiveView("clients");
  }

  return (
    <EmployeeWorkspaceShell
      active={activeView}
      employeeName={session.name}
      onViewChange={handleViewChange}
    >
      {activeView === "overview" ? (
        <Overview
          session={session}
          onOpenClients={() => openClients(false)}
          onAddClient={() => openClients(true)}
          onOpenClient={openClient}
        />
      ) : selectedClientId ? (
        <ClientDetail clientId={selectedClientId} onBack={() => setSelectedClientId(null)} />
      ) : (
        <ClientsView
          onSelectClient={setSelectedClientId}
          autoOpenAdd={pendingAdd}
          onAutoOpenConsumed={() => setPendingAdd(false)}
        />
      )}
    </EmployeeWorkspaceShell>
  );
}

function Overview({
  session,
  onOpenClients,
  onAddClient,
  onOpenClient,
}: {
  session: Session;
  onOpenClients: () => void;
  onAddClient: () => void;
  onOpenClient: (clientId: string) => void;
}) {
  const clientsQuery = useClients();
  const clients = clientsQuery.data ?? [];
  const isAdmin = session.role === "admin";
  const secondaryLabel = isAdmin ? "Unassigned" : "Assigned to me";
  const secondaryCount = isAdmin
    ? clients.filter((client) => client.assignedTo === null).length
    : clients.filter((client) => client.assignedTo === session.id).length;
  const withPanCount = clients.filter((client) => client.panNo.trim() !== "").length;
  const itSavedCount = clients.filter((client) => Boolean(client.itInfo[CURRENT_FY])).length;

  const metrics = [
    {
      label: "Total clients",
      value: clients.length,
      note: "Visible in your workspace",
      icon: UsersRound,
      tone: "text-information",
    },
    {
      label: secondaryLabel,
      value: secondaryCount,
      note: isAdmin ? "Not assigned to an employee" : "Assigned to your login",
      icon: isAdmin ? UserX : UserCheck,
      tone: "text-primary",
    },
    {
      label: "With PAN",
      value: withPanCount,
      note: "PAN recorded",
      icon: FileText,
      tone: "text-warning",
    },
    {
      label: "IT info saved",
      value: itSavedCount,
      note: `F/Y ${CURRENT_FY} saved`,
      icon: CircleCheck,
      tone: "text-positive",
    },
  ];

  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Employee workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-normal sm:text-[28px]">Overview</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Welcome, {session.name}. Your workspace is ready.
          </p>
        </div>
        <Badge variant="outline" className="border-border bg-card text-muted-foreground">
          {isAdmin ? "Admin access" : "Employee access"}
        </Badge>
      </div>

      <section aria-label="Workspace summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ icon: Icon, label, note, tone, value }) => (
          <Card key={label} className="rounded-lg border-border shadow-none">
            <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <p className="mt-3 text-3xl font-bold leading-none tabular-nums">
                  {clientsQuery.isLoading ? "—" : value}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">{note}</p>
              </div>
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-md bg-muted ${tone}`}
              >
                <Icon className="size-[18px]" aria-hidden="true" />
              </span>
            </CardContent>
          </Card>
        ))}
      </section>

      {clientsQuery.isError && (
        <p role="alert" className="mt-4 text-sm font-medium text-destructive">
          {errorMessage(clientsQuery.error, "Could not load clients.")}
        </p>
      )}

      <SpecialDatesCard clients={clients} onSelectClient={onOpenClient} />

      <Card className="mt-8 rounded-lg border-border shadow-none">
        <CardContent className="flex flex-col items-start gap-3 p-5 sm:p-6">
          <div>
            <h2 className="text-base font-semibold">Client database</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
              Add a new client or open Clients to view the full client database and edit IT
              information.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="corporate" size="sm" onClick={onAddClient}>
              <UserPlus aria-hidden="true" />
              ADD CLIENT
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={onOpenClients}>
              OPEN CLIENTS
            </Button>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
