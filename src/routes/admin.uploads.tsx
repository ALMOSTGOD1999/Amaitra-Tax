import { createFileRoute, redirect } from "@tanstack/react-router";
import { FileSpreadsheet, LockKeyhole } from "lucide-react";

import { WorkspaceShell } from "@/components/tax-office/workspace-shell";
import { getSessionFn } from "@/lib/auth";

export const Route = createFileRoute("/admin/uploads")({
  beforeLoad: async () => {
    const session = await getSessionFn();
    if (session?.role !== "admin") throw redirect({ to: "/login" });
  },
  head: () => ({
    meta: [
      { title: "Daily Work Files | Arindam Maitra Tax Consultancy" },
      {
        name: "description",
        content:
          "Admin workspace for employee-submitted daily Excel workbooks at Arindam Maitra Tax Consultancy.",
      },
      { property: "og:title", content: "Daily Work Files | Arindam Maitra Tax Consultancy" },
      {
        property: "og:description",
        content: "Employee-submitted daily Excel workbooks for Arindam Maitra Tax Consultancy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DailyWorkUpload,
});

function DailyWorkUpload() {
  return (
    <WorkspaceShell active="admin">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Administration
          </p>
          <h1 className="mt-2 text-2xl font-bold sm:text-[28px]">Daily work files</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Excel work sheets submitted by employees.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground">
          <LockKeyhole className="size-4 text-primary" aria-hidden="true" />
          Admin workspace
        </span>
      </div>

      <section
        aria-labelledby="submissions-heading"
        className="overflow-hidden rounded-lg border border-border bg-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <div>
            <h2 id="submissions-heading" className="text-base font-semibold">
              Recent submissions
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">Employee-submitted Excel workbooks</p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 px-4 py-12 text-center sm:px-5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-secondary text-primary">
            <FileSpreadsheet className="size-5" aria-hidden="true" />
          </span>
          <p className="text-sm font-medium">No daily work files submitted yet.</p>
          <p className="max-w-sm text-xs text-muted-foreground">
            File storage is not connected yet, so there are no workbook submissions to review.
          </p>
        </div>
      </section>
    </WorkspaceShell>
  );
}
