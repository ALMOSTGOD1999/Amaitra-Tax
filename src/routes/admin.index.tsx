import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import {
  BriefcaseBusiness,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Clock3,
  UsersRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { WorkspaceShell } from "@/components/tax-office/workspace-shell";
import { AssignEmployeeDialog } from "@/components/tax-office/assign-employee-dialog";
import { FINANCIAL_YEARS, useWorkspaceYears } from "@/lib/workspace-years";
import { getSessionFn } from "@/lib/auth";
import { statusTone, taxClients, taxEmployees } from "@/lib/tax-demo-data";

export const Route = createFileRoute("/admin/")({
  beforeLoad: async () => {
    const session = await getSessionFn();
    if (session?.role !== "admin") throw redirect({ to: "/login" });
  },
  head: () => ({
    meta: [
      { title: "Practice overview | Arindam Maitra Tax Consultancy" },
      {
        name: "description",
        content: "A clear view of client records and tax work for Arindam Maitra Tax Consultancy.",
      },
      { property: "og:title", content: "Practice overview | Arindam Maitra Tax Consultancy" },
      {
        property: "og:description",
        content: "Client records and tax work overview for Arindam Maitra Tax Consultancy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

const reviewCount = taxClients.filter((client) => client.status === "Needs review").length;
const readyCount = taxClients.filter((client) => client.status === "Ready to file").length;
const inProgressCount = taxClients.filter((client) => client.status === "In progress").length;

const summary = [
  {
    label: "Client records",
    value: taxClients.length,
    note: "Sample records",
    icon: UsersRound,
    tone: "text-information",
  },
  {
    label: "In progress",
    value: inProgressCount,
    note: "Currently being prepared",
    icon: Clock3,
    tone: "text-primary",
  },
  {
    label: "Needs review",
    value: reviewCount,
    note: "Waiting for a check",
    icon: CircleAlert,
    tone: "text-warning",
  },
  {
    label: "Ready to file",
    value: readyCount,
    note: "Preparation complete",
    icon: CircleCheck,
    tone: "text-positive",
  },
];

function Dashboard() {
  const { assessmentYear, financialYear, setFinancialYear } = useWorkspaceYears();

  return (
    <WorkspaceShell active="dashboard">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Tax practice
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-normal sm:text-[28px]">Overview</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            A snapshot of client work across the practice.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AssignEmployeeDialog />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex cursor-pointer items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                aria-label={`Financial year ${financialYear}. Change financial year`}
              >
                <BriefcaseBusiness className="size-4 text-primary" aria-hidden="true" />
                Financial year {financialYear}
                <ChevronDown className="ml-1 size-3.5" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[180px]">
              {FINANCIAL_YEARS.map((year) => (
                <DropdownMenuItem
                  key={year}
                  onClick={() => setFinancialYear(year)}
                  className="justify-between"
                >
                  {year}
                  {year === financialYear && <Check className="size-3.5" aria-hidden="true" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <section aria-label="Practice summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map(({ icon: Icon, label, note, tone, value }) => (
          <Card key={label} className="rounded-lg border-border shadow-none">
            <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <p className="mt-3 text-3xl font-bold leading-none tabular-nums">{value}</p>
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

      <section className="mt-8 overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-base font-semibold">Recent client records</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Fictional sample records for the workspace preview
            </p>
          </div>
          <span className="rounded-sm border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
            {taxClients.length} records
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="bg-muted/60 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <th className="px-5 py-3">Client</th>
                <th className="px-4 py-3">Tax profile</th>
                <th className="px-4 py-3">Assigned to</th>
                <th className="px-4 py-3">Last updated</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {taxClients.map((client) => {
                const employee = taxEmployees.find((item) => item.name === client.assignedTo);
                return (
                  <tr
                    key={client.id}
                    className="border-t border-border/80 transition-colors hover:bg-muted/40"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold">{client.name}</p>
                      <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                        {client.pan}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">{client.entity}</td>
                    <td className="px-4 py-4 text-sm">
                      {employee ? (
                        <Button asChild variant="link" className="h-auto p-0 text-foreground">
                          <Link
                            to="/admin/employees/$employeeId"
                            params={{ employeeId: employee.id }}
                          >
                            {employee.name}
                          </Link>
                        </Button>
                      ) : (
                        client.assignedTo
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">{client.updated}</td>
                    <td className="px-5 py-4">
                      <span className={statusTone[client.status]}>{client.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-5">
          <span>Assessment year {assessmentYear}</span>
          <span>Sample client information</span>
        </div>
      </section>
    </WorkspaceShell>
  );
}
