import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowLeft, CircleAlert, CircleCheck, UsersRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { WorkspaceShell } from "@/components/tax-office/workspace-shell";
import { getSessionFn } from "@/lib/auth";
import { getTaxEmployee, statusTone, taxClients } from "@/lib/tax-demo-data";

export const Route = createFileRoute("/admin/employees/$employeeId")({
  beforeLoad: async () => {
    const session = await getSessionFn();
    if (session?.role !== "admin") throw redirect({ to: "/login" });
  },
  head: ({ params }) => {
    const employee = getTaxEmployee(params.employeeId);
    const title = employee
      ? `${employee.name} | Employee Profile | Arindam Maitra Tax Consultancy`
      : `Employee Profile | Arindam Maitra Tax Consultancy`;
    const description = employee
      ? `Assigned client records and work overview for ${employee.name} at Arindam Maitra Tax Consultancy.`
      : "Employee profile at Arindam Maitra Tax Consultancy.";

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: EmployeeProfile,
});

function EmployeeProfile() {
  const { employeeId } = Route.useParams();
  const employee = getTaxEmployee(employeeId);
  const assignedClients = employee
    ? taxClients.filter((client) => client.assignedTo === employee.name)
    : [];

  if (!employee) {
    return (
      <WorkspaceShell active="dashboard" pageLabel="Employee profile">
        <div className="max-w-xl py-8">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Employee profile
          </p>
          <h1 className="mt-2 text-2xl font-bold">Employee not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This employee profile is not in the sample directory.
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

  const reviewCount = assignedClients.filter((client) => client.status === "Needs review").length;
  const readyCount = assignedClients.filter((client) => client.status === "Ready to file").length;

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
          <p className="mt-1 text-sm text-muted-foreground">Team member · Tax Consultancy</p>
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
              <p className="text-sm font-medium text-muted-foreground">Needs review</p>
              <p className="mt-2 text-2xl font-bold tabular-nums">{reviewCount}</p>
            </div>
            <CircleAlert className="size-5 text-warning" aria-hidden="true" />
          </CardContent>
        </Card>
        <Card className="rounded-lg border-border shadow-none">
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Ready to file</p>
              <p className="mt-2 text-2xl font-bold tabular-nums">{readyCount}</p>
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
            <table className="w-full min-w-[700px] border-collapse text-left">
              <thead>
                <tr className="bg-muted/60 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  <th scope="col" className="px-5 py-3">
                    Client
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Tax profile
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Last updated
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {assignedClients.map((client) => (
                  <tr key={client.id} className="border-t border-border/80">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold">{client.name}</p>
                      <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                        {client.pan}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">{client.entity}</td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">{client.updated}</td>
                    <td className="px-5 py-4">
                      <span className={statusTone[client.status]}>{client.status}</span>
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
