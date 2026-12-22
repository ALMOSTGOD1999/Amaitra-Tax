import { Cake, Heart } from "lucide-react";

import { groupSpecialDates, useSpecialDates } from "@/lib/special-dates";
import type { ClientRecord } from "@/lib/client-store";

export function SpecialDatesCard({
  clients,
  onSelectClient,
}: {
  clients: ClientRecord[];
  onSelectClient: (clientId: string) => void;
}) {
  const entries = useSpecialDates(clients);
  const groups = groupSpecialDates(entries);

  return (
    <section
      aria-label="Special dates"
      className="mt-8 overflow-hidden rounded-lg border border-border bg-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
        <div>
          <h2 className="text-base font-semibold">Special dates</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Birthdays and anniversaries — today and the next two days
          </p>
        </div>
        <span className="rounded-sm border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
          {entries.length} upcoming
        </span>
      </div>
      {entries.length === 0 ? (
        <p className="px-5 py-6 text-sm text-muted-foreground">
          No birthdays or anniversaries in the next three days.
        </p>
      ) : (
        groups.map((group) => (
          <div key={group.dayOffset}>
            <p className="bg-muted/60 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              {group.label}
            </p>
            <ul className="divide-y divide-border/80">
              {group.entries.map((entry) => (
                <li
                  key={`${entry.clientId}-${entry.occasion}`}
                  className="flex items-center justify-between gap-3 px-5 py-3"
                >
                  <button
                    type="button"
                    onClick={() => onSelectClient(entry.clientId)}
                    className="flex min-w-0 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <span
                      className={`flex size-8 shrink-0 items-center justify-center rounded-md ${
                        entry.occasion === "Birthday"
                          ? "bg-warning/10 text-warning"
                          : "bg-positive/10 text-positive"
                      }`}
                    >
                      {entry.occasion === "Birthday" ? (
                        <Cake className="size-4" aria-hidden="true" />
                      ) : (
                        <Heart className="size-4" aria-hidden="true" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold hover:underline">
                        {entry.clientName}
                      </span>
                      <span className="block text-xs text-muted-foreground">{entry.occasion}</span>
                    </span>
                  </button>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {entry.occurrence.toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </section>
  );
}
