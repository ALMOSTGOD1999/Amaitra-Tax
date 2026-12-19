import { useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Check, Eye, FileSpreadsheet, LockKeyhole, UsersRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { WorkspaceShell } from "@/components/tax-office/workspace-shell";
import { getSessionFn } from "@/lib/auth";

type SubmissionStatus = "Received" | "Reviewed";

const submissions = [
  {
    id: "moumita-dutta",
    employee: "Moumita Dutta",
    filename: "Moumita_Dutta_Daily_Work_30_Nov_2026.xlsx",
    submittedAt: "30 Nov 2026 · 11:24 AM",
    size: "248 KB",
    status: "Received" as SubmissionStatus,
    rows: [
      {
        time: "09:15 AM",
        client: "Ananya Sen",
        work: "Form 16 reconciliation",
        notes: "Matched salary and TDS figures",
        status: "Complete",
      },
      {
        time: "10:05 AM",
        client: "Rohan Das",
        work: "ITR preparation",
        notes: "Bank interest details pending",
        status: "In progress",
      },
      {
        time: "11:10 AM",
        client: "Bengal Textiles",
        work: "GST return review",
        notes: "Checked purchase register",
        status: "Complete",
      },
    ],
  },
  {
    id: "debanjan-pal",
    employee: "Debanjan Pal",
    filename: "Debanjan_Pal_Daily_Work_30_Nov_2026.xlsx",
    submittedAt: "30 Nov 2026 · 10:52 AM",
    size: "316 KB",
    status: "Reviewed" as SubmissionStatus,
    rows: [
      {
        time: "09:00 AM",
        client: "Mitra & Sons",
        work: "Quarterly accounts",
        notes: "Posted October bank entries",
        status: "Complete",
      },
      {
        time: "09:50 AM",
        client: "Sanjay Ghosh",
        work: "Advance tax calculation",
        notes: "Estimate shared for approval",
        status: "Complete",
      },
      {
        time: "10:30 AM",
        client: "Kolkata Foods",
        work: "GST reconciliation",
        notes: "Flagged two invoice mismatches",
        status: "Follow-up",
      },
    ],
  },
  {
    id: "sohom-roy",
    employee: "Sohom Roy",
    filename: "Sohom_Roy_Daily_Work_29_Nov_2026.xlsx",
    submittedAt: "29 Nov 2026 · 5:18 PM",
    size: "192 KB",
    status: "Received" as SubmissionStatus,
    rows: [
      {
        time: "10:20 AM",
        client: "Priya Mukherjee",
        work: "Capital gains summary",
        notes: "Reviewed sale and purchase proofs",
        status: "Complete",
      },
      {
        time: "01:15 PM",
        client: "Dutta Engineering",
        work: "TDS return preparation",
        notes: "Challan confirmation required",
        status: "In progress",
      },
      {
        time: "04:05 PM",
        client: "Arup Chatterjee",
        work: "ITR document check",
        notes: "All submitted documents indexed",
        status: "Complete",
      },
    ],
  },
];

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
  const [records, setRecords] = useState(submissions);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(null);
  const selectedSubmission = records.find(({ id }) => id === selectedSubmissionId);

  const markReviewed = (id: string) => {
    setRecords((currentRecords) =>
      currentRecords.map((record) =>
        record.id === id ? { ...record, status: "Reviewed" } : record,
      ),
    );
  };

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
            <p className="mt-1 text-xs text-muted-foreground">Sample employee submissions</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-sm border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
            <UsersRound className="size-3.5" aria-hidden="true" />
            {records.length} files · {records.length} employees
          </span>
        </div>

        <ul aria-label="Submitted Excel workbooks" className="divide-y divide-border">
          {records.map((submission) => (
            <li
              key={submission.id}
              className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-secondary text-primary">
                  <FileSpreadsheet className="size-[18px]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{submission.employee}</p>
                  <p
                    className="mt-1 truncate text-xs text-muted-foreground"
                    title={submission.filename}
                  >
                    {submission.filename}
                  </p>
                </div>
              </div>
              <div className="ml-[52px] flex flex-wrap items-center justify-between gap-3 sm:ml-0 sm:justify-end">
                <div className="text-xs text-muted-foreground sm:text-right">
                  <p>{submission.submittedAt}</p>
                  <p className="mt-1">{submission.size}</p>
                </div>
                <span
                  className={`inline-flex min-w-[78px] justify-center rounded-sm px-2 py-1 text-[11px] font-semibold ${submission.status === "Reviewed" ? "bg-positive/10 text-positive" : "bg-muted text-muted-foreground"}`}
                >
                  {submission.status}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedSubmissionId(submission.id)}
                >
                  <Eye aria-hidden="true" />
                  View
                </Button>
              </div>
            </li>
          ))}
        </ul>

        <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-5">
          Sample records and workbook contents are shown for preview. Actual file storage is not
          connected yet.
        </p>
      </section>

      <Dialog
        open={selectedSubmissionId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedSubmissionId(null);
        }}
      >
        {selectedSubmission && (
          <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto p-0">
            <div className="border-b border-border px-5 py-5 sm:px-7">
              <DialogHeader className="pr-8">
                <div className="mb-3 flex size-10 items-center justify-center rounded-md bg-secondary text-primary">
                  <FileSpreadsheet className="size-5" aria-hidden="true" />
                </div>
                <DialogTitle className="break-all text-left text-base">
                  {selectedSubmission.filename}
                </DialogTitle>
                <DialogDescription>Spreadsheet preview · Sample workbook</DialogDescription>
              </DialogHeader>
            </div>

            <div className="grid grid-cols-2 gap-4 border-b border-border px-5 py-4 text-sm sm:grid-cols-4 sm:px-7">
              <div>
                <p className="text-xs text-muted-foreground">Employee</p>
                <p className="mt-1 font-medium">{selectedSubmission.employee}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Submitted</p>
                <p className="mt-1 font-medium">{selectedSubmission.submittedAt}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">File size</p>
                <p className="mt-1 font-medium">{selectedSubmission.size}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Review status</p>
                <p
                  className={`mt-1 font-semibold ${selectedSubmission.status === "Reviewed" ? "text-positive" : "text-muted-foreground"}`}
                >
                  {selectedSubmission.status}
                </p>
              </div>
            </div>

            <div className="px-5 py-5 sm:px-7">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="border-b-2 border-primary px-3 py-2 text-sm font-semibold">
                  Daily Work
                </span>
                <span className="text-xs text-muted-foreground">
                  {selectedSubmission.rows.length} entries
                </span>
              </div>
              <div className="overflow-x-auto rounded-md border border-border">
                <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                  <thead className="bg-muted text-muted-foreground">
                    <tr>
                      <th scope="col" className="border-b border-border px-3 py-2.5 font-semibold">
                        Time
                      </th>
                      <th scope="col" className="border-b border-border px-3 py-2.5 font-semibold">
                        Client
                      </th>
                      <th scope="col" className="border-b border-border px-3 py-2.5 font-semibold">
                        Work item
                      </th>
                      <th scope="col" className="border-b border-border px-3 py-2.5 font-semibold">
                        Notes
                      </th>
                      <th scope="col" className="border-b border-border px-3 py-2.5 font-semibold">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedSubmission.rows.map((row, index) => (
                      <tr
                        key={`${row.time}-${index}`}
                        className="border-b border-border last:border-b-0"
                      >
                        <td className="whitespace-nowrap px-3 py-3 text-muted-foreground">
                          {row.time}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 font-medium">{row.client}</td>
                        <td className="whitespace-nowrap px-3 py-3">{row.work}</td>
                        <td className="px-3 py-3 text-muted-foreground">{row.notes}</td>
                        <td className="whitespace-nowrap px-3 py-3">{row.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                  Sample worksheet values only; original Excel files are not available.
                </p>
                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={() => setSelectedSubmissionId(null)}>
                    Close
                  </Button>
                  {selectedSubmission.status === "Received" ? (
                    <Button onClick={() => markReviewed(selectedSubmission.id)}>
                      <Check aria-hidden="true" />
                      Mark reviewed
                    </Button>
                  ) : (
                    <span className="inline-flex items-center gap-2 px-2 text-sm font-medium text-positive">
                      <Check className="size-4" aria-hidden="true" />
                      Reviewed
                    </span>
                  )}
                </div>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </WorkspaceShell>
  );
}
