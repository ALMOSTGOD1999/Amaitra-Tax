import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { WorkspaceShell } from "@/components/tax-office/workspace-shell";
import { statusBadgeClass } from "@/components/employee/client-helpers";
import { useClients } from "@/components/employee/use-clients";
import { getSessionFn } from "@/lib/auth";
import { listEmployeesFn } from "@/lib/staff";
import type { ClientRecord } from "@/lib/client-store";

export const Route = createFileRoute("/admin/clients/")({
  beforeLoad: async () => {
    const session = await getSessionFn();
    if (session?.role !== "admin") throw redirect({ to: "/login" });
  },
  head: () => ({
    meta: [
      { title: "My clients | Arindam Maitra Tax Consultancy" },
      {
        name: "description",
        content: "Complete client list for Arindam Maitra Tax Consultancy.",
      },
      { property: "og:title", content: "My clients | Arindam Maitra Tax Consultancy" },
      {
        property: "og:description",
        content: "Complete client list for Arindam Maitra Tax Consultancy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MyClients,
});

function taxProfile(client: ClientRecord): string {
  const type = client.type.trim();
  const constitution = client.constitution.trim();
  if (type && constitution) return `${type} · ${constitution}`;
  return type || constitution || "—";
}

function MyClients() {
  const clientsQuery = useClients();
  const employeesQuery = useQuery({
    queryKey: ["employees"],
    queryFn: () => listEmployeesFn(),
  });

  const clients = [...(clientsQuery.data ?? [])].sort((a, b) => a.slNo - b.slNo);
  const employees = employeesQuery.data ?? [];
  const loading = clientsQuery.isLoading || employeesQuery.isLoading;

  const renderBody = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan={6} className="px-5 py-8 text-sm text-muted-foreground">
            Loading client records…
          </td>
        </tr>
      );
    }
    if (clientsQuery.isError) {
      return (
        <tr>
          <td colSpan={6} className="px-5 py-8 text-sm text-muted-foreground">
            Could not load client records.
          </td>
        </tr>
      );
    }
    if (clients.length === 0) {
      return (
        <tr>
          <td colSpan={6} className="px-5 py-8 text-sm text-muted-foreground">
            No client records yet.
          </td>
        </tr>
      );
    }
    return clients.map((client) => {
      const assignedEmployee = client.assignedTo
        ? employees.find((employee) => employee.id === client.assignedTo)
        : undefined;
      return (
        <tr
          key={client.id}
          className="border-t border-border/80 transition-colors hover:bg-muted/40"
        >
          <td className="px-5 py-4 text-sm tabular-nums text-muted-foreground">{client.slNo}</td>
          <td className="px-4 py-4">
            <Button asChild variant="link" className="h-auto p-0 text-sm font-semibold">
              <Link to="/admin/clients/$clientId" params={{ clientId: client.id }}>
                {client.clientName}
              </Link>
            </Button>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground">
              {client.panNo.trim() || "PAN not recorded"}
            </p>
          </td>
          <td className="px-4 py-4 text-sm text-muted-foreground">{taxProfile(client)}</td>
          <td className="px-4 py-4 text-sm">
            {assignedEmployee ? (
              <Button asChild variant="link" className="h-auto p-0 text-foreground">
                <Link
                  to="/admin/employees/$employeeId"
                  params={{ employeeId: assignedEmployee.id }}
                >
                  {assignedEmployee.name}
                </Link>
              </Button>
            ) : client.assignedTo ? (
              client.assignedTo
            ) : (
              <span className="text-muted-foreground">Unassigned</span>
            )}
          </td>
          <td className="px-4 py-4">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${statusBadgeClass(client.status)}`}
            >
              {client.status}
            </span>
          </td>
          <td className="px-4 py-4 text-xs text-muted-foreground">
            {new Date(client.updatedAt).toLocaleString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
          </td>
        </tr>
      );
    });
  };

  return (
    <WorkspaceShell active="dashboard" pageLabel="My clients">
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
        <h1 className="mt-2 text-2xl font-bold tracking-normal sm:text-[28px]">My Clients</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Every client record in the practice. Select a client name to view full details.
        </p>
      </div>

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <h2 className="text-base font-semibold">Client list</h2>
          <span className="rounded-sm border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
            {clients.length} clients
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[840px] border-collapse text-left">
            <thead>
              <tr className="bg-muted/60 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <th className="px-5 py-3">SL no</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Tax profile</th>
                <th className="px-4 py-3">Assigned to</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last updated</th>
              </tr>
            </thead>
            <tbody>{renderBody()}</tbody>
          </table>
        </div>
      </section>
    </WorkspaceShell>
  );
}
