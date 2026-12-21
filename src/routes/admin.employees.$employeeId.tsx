import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowLeft, CircleCheck, Fingerprint, UsersRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { WorkspaceShell } from "@/components/tax-office/workspace-shell";
import { getSessionFn } from "@/lib/auth";
import { listEmployeesFn } from "@/lib/staff";
import { useClients } from "@/components/employee/use-clients";

export const Route = createFileRoute("/admin/employees/$employeeId")({
  beforeLoad: async () => {
    const session = await getSessionFn();
    if (session?.role !== "admin") throw redirect({ to: "/login" });
  },
  head: () => ({
    meta: [
      { title: "Employee profile | Arindam Maitra Tax Consultancy" },
      {
        name: "description",
        content: "Assigned client records and work overview at Arindam Maitra Tax Consultancy.",
      },
      { property: "og:title", content: "Employee profile | Arindam Maitra Tax Consultancy" },
      {
        property: "og:description",
        content: "Assigned client records and work overview at Arindam Maitra Tax Consultancy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EmployeeProfile,
});

function formatUpdated(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function EmployeeProfile() {
  const { employeeId } = Route.useParams();
  const clientsQuery = useClients();
  const employeesQuery = useQuery({
    queryKey: ["employees"],
    queryFn: () => listEmployeesFn(),
  });

  const employee = (employeesQuery.data ?? []).find((item) => item.id === employeeId);
  const assignedClients = (clientsQuery.data ?? [])
    .filter((client) => client.assignedTo === employeeId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const loading = clientsQuery.isLoading || employeesQuery.isLoading;

  if (!loading && !employee) {
    return (
      <WorkspaceShell active="dashboard" pageLabel="Employee profile">
        <div className="max-w-xl py-8">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Employee profile
          </p>
          <h1 className="mt-2 text-2xl font-bold">Employee not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This employee profile does not exist.
          </p>
          <Button asChild variant="outline" className="mt-5">
            <Link to="/admin">
              <ArrowLeft aria-hidden="true" /> Back to overview
            </Link>
          </Button>
        </div>
      </WorkspaceShell>
    );
  }

  if (loading || !employee) {
    return (
      <WorkspaceShell active="dashboard" pageLabel="Employee profile">
        <p className="py-8 text-sm text-muted-foreground">Loading employee profile…</p>
      </WorkspaceShell>
    );
  }

  const panCount = assignedClients.filter((client) => client.panNo.trim()).length;
  const itInfoCount = assignedClients.filter(
    (client) => Object.keys(client.itInfo).length > 0,
  ).length;

  return (
    <WorkspaceShell active="dashboard" pageLabel="Employee profile">
      <div className="mb-5">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to="/admin">
            <ArrowLeft aria-hidden="true" /> Overview
          </Link>
        </Button>
      </div>

      <section className="mb-7 flex flex-wrap items-center gap-4 border-b border-border pb-6">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-secondary text-lg font-bold text-secondary-foreground">
          {employee.name
            .split(" ")
            .map((part) => part.charAt(0))
            .join("")}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Employee profile
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-[28px]">{employee.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Login ID {employee.id} · Tax Consultancy
          </p>
        </div>
      </section>

      <section aria-label={`${employee.name} work summary`} className="grid gap-3 sm:grid-cols-3">
        <Card className="rounded-lg border-border shadow-none">
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Assigned clients</p>
              <p className="mt-2 text-2xl font-bold tabular-nums">{assignedClients.length}</p>
            </div>
            <UsersRound className="size-5 text-information" aria-hidden="true" />
          </CardContent>
        </Card>
        <Card className="rounded-lg border-border shadow-none">
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">With PAN</p>
              <p className="mt-2 text-2xl font-bold tabular-nums">{panCount}</p>
            </div>
            <Fingerprint className="size-5 text-warning" aria-hidden="true" />
          </CardContent>
        </Card>
        <Card className="rounded-lg border-border shadow-none">
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">IT info saved</p>
              <p className="mt-2 text-2xl font-bold tabular-nums">{itInfoCount}</p>
            </div>
            <CircleCheck className="size-5 text-positive" aria-hidden="true" />
          </CardContent>
        </Card>
      </section>

      <section
        aria-labelledby="assigned-clients-heading"
        className="mt-8 overflow-hidden rounded-lg border border-border bg-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <div>
            <h2 id="assigned-clients-heading" className="text-base font-semibold">
              Assigned client records
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Clients currently assigned to {employee.name}
            </p>
          </div>
          <span className="rounded-sm border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
            {assignedClients.length} clients
          </span>
        </div>
        {assignedClients.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="bg-muted/60 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  <th scope="col" className="px-5 py-3">
                    Client
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Tax profile
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Last updated
                  </th>
                </tr>
              </thead>
              <tbody>
                {assignedClients.map((client) => (
                  <tr key={client.id} className="border-t border-border/80">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold">{client.clientName}</p>
                      <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                        {client.panNo.trim() || "PAN not recorded"}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {client.type.trim() || "—"}
                    </td>
                    <td className="px-5 py-4 text-xs text-muted-foreground">
                      {formatUpdated(client.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 py-8 text-sm text-muted-foreground">
            No client records are currently assigned.
          </p>
        )}
      </section>
    </WorkspaceShell>
  );
}
