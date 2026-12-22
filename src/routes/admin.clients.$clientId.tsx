import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";

import { ClientDetail } from "@/components/employee/client-detail";
import { WorkspaceShell } from "@/components/tax-office/workspace-shell";
import { getSessionFn } from "@/lib/auth";

export const Route = createFileRoute("/admin/clients/$clientId")({
  beforeLoad: async () => {
    const session = await getSessionFn();
    if (session?.role !== "admin") throw redirect({ to: "/login" });
  },
  head: () => ({
    meta: [
      { title: "Client record | Arindam Maitra Tax Consultancy" },
      {
        name: "description",
        content: "Full client record details at Arindam Maitra Tax Consultancy.",
      },
      { property: "og:title", content: "Client record | Arindam Maitra Tax Consultancy" },
      {
        property: "og:description",
        content: "Full client record details at Arindam Maitra Tax Consultancy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminClientRecord,
});

function AdminClientRecord() {
  const { clientId } = Route.useParams();
  const navigate = useNavigate();

  return (
    <WorkspaceShell active="dashboard" pageLabel="Client record">
      <ClientDetail clientId={clientId} onBack={() => void navigate({ to: "/admin/clients" })} />
    </WorkspaceShell>
  );
}
