import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { WorkspaceShell } from "@/components/tax-office/workspace-shell";
import { useClients } from "@/components/employee/use-clients";
import { getSessionFn } from "@/lib/auth";
import { listEmployeesFn } from "@/lib/staff";

export const Route = createFileRoute("/admin/employees/")({
  beforeLoad: async () => {
    const session = await getSessionFn();
    if (session?.role !== "admin") throw redirect({ to: "/login" });
  },
  head: () => ({
    meta: [
      { title: "My employees | Arindam Maitra Tax Consultancy" },
      {
        name: "description",
        content: "Complete employee list for Arindam Maitra Tax Consultancy.",
      },
      { property: "og:title", content: "My employees | Arindam Maitra Tax Consultancy" },
      {
        property: "og:description",
        content: "Complete employee list for Arindam Maitra Tax Consultancy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MyEmployees,
});

function formatDate(iso: string): string {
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

function MyEmployees() {
  const employeesQuery = useQuery({
    queryKey: ["employees"],
    queryFn: () => listEmployeesFn(),
  });
  const clientsQuery = useClients();

  const employees = employeesQuery.data ?? [];
  const clients = clientsQuery.data ?? [];
  const loading = employeesQuery.isLoading || clientsQuery.isLoading;

  const renderBody = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan={5} className="px-5 py-8 text-sm text-muted-foreground">
            Loading employees…
          </td>
        </tr>
      );
    }
    if (employeesQuery.isError) {
      return (
        <tr>
          <td colSpan={5} className="px-5 py-8 text-sm text-muted-foreground">
            Could not load employees.
          </td>
        </tr>
      );
    }
    if (employees.length === 0) {
      return (
        <tr>
          <td colSpan={5} className="px-5 py-8 text-sm text-muted-foreground">
            No employees yet. Use ASSIGN EMPLOYEE on the overview to create one.
          </td>
        </tr>
      );
    }
    return employees.map((employee) => {
      const assignedCount = clients.filter((client) => client.assignedTo === employee.id).length;
      return (
        <tr
          key={employee.id}
          className="border-t border-border/80 transition-colors hover:bg-muted/40"
        >
          <td className="px-5 py-4">
            <Button asChild variant="link" className="h-auto p-0 text-sm font-semibold">
              <Link to="/admin/employees/$employeeId" params={{ employeeId: employee.id }}>
                {employee.name}
              </Link>
            </Button>
          </td>
          <td className="px-4 py-4 font-mono text-sm text-muted-foreground">{employee.id}</td>
          <td className="px-4 py-4">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                employee.active ? "bg-positive/10 text-positive" : "bg-muted text-muted-foreground"
              }`}
            >
              {employee.active ? "Active" : "Inactive"}
            </span>
          </td>
          <td className="px-4 py-4 text-sm tabular-nums">{assignedCount}</td>
          <td className="px-4 py-4 text-xs text-muted-foreground">
            {formatDate(employee.createdAt)}
          </td>
        </tr>
      );
    });
  };

  return (
    <WorkspaceShell active="dashboard" pageLabel="My employees">
      <div className="mb-5">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to="/admin">
            <ArrowLeft aria-hidden="true" /> Overview
          </Link>
        </Button>
      </div>

      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Tax practice
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-normal sm:text-[28px]">My Employees</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Everyone with workspace access. Select an employee name to view full details.
        </p>
      </div>

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <h2 className="text-base font-semibold">Employee list</h2>
          <span className="rounded-sm border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
            {employees.length} employees
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="bg-muted/60 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <th className="px-5 py-3">Employee</th>
                <th className="px-4 py-3">Login ID</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Assigned clients</th>
                <th className="px-4 py-3">Created</th>
              </tr>
            </thead>
            <tbody>{renderBody()}</tbody>
          </table>
        </div>
      </section>
    </WorkspaceShell>
  );
}
