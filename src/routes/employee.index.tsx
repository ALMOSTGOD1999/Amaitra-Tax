import { useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { CircleAlert, CircleCheck, Clock3, UsersRound } from "lucide-react";

import { EmployeeWorkspaceShell, type EmployeeView } from "@/components/employee/workspace-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getSessionFn } from "@/lib/auth";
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

const metrics = [
  { label: "Assigned clients", value: 0, icon: UsersRound, tone: "text-information" },
  { label: "In progress", value: 0, icon: Clock3, tone: "text-primary" },
  { label: "Needs review", value: 0, icon: CircleAlert, tone: "text-warning" },
  { label: "Ready to file", value: 0, icon: CircleCheck, tone: "text-positive" },
];

function EmployeeWorkspace() {
  const { session } = Route.useRouteContext();
  const [activeView, setActiveView] = useState<EmployeeView>("overview");

  return (
    <EmployeeWorkspaceShell
      active={activeView}
      employeeName={session.name}
      onViewChange={setActiveView}
    >
      {activeView === "overview" ? <Overview name={session.name} /> : <Clients />}
    </EmployeeWorkspaceShell>
  );
}

function Overview({ name }: { name: string }) {
  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Employee workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-normal sm:text-[28px]">Overview</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Welcome, {name}. Your workspace is ready.
          </p>
        </div>
        <Badge variant="outline" className="border-border bg-card text-muted-foreground">
          Workspace ready
        </Badge>
      </div>

      <section aria-label="Workspace summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ icon: Icon, label, tone, value }) => (
          <Card key={label} className="rounded-lg border-border shadow-none">
            <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <p className="mt-3 text-3xl font-bold leading-none tabular-nums">{value}</p>
                <p className="mt-2 text-xs text-muted-foreground">No records yet</p>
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

      <Card className="mt-8 rounded-lg border-border shadow-none">
        <CardContent className="flex flex-col items-start gap-2 p-5 sm:p-6">
          <h2 className="text-base font-semibold">Your work will appear here</h2>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Client records and work summaries will be added to this workspace once they are assigned
            to you.
          </p>
        </CardContent>
      </Card>
    </>
  );
}

function Clients() {
  return (
    <>
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Employee workspace
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-normal sm:text-[28px]">Clients</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Client records assigned to your workspace.
        </p>
      </div>

      <Card className="rounded-lg border-border shadow-none">
        <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <span className="flex size-11 items-center justify-center rounded-md bg-secondary text-primary">
            <UsersRound className="size-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-base font-semibold">No clients yet.</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Client records will appear here once they are assigned to you.
          </p>
        </CardContent>
      </Card>
    </>
  );
}
