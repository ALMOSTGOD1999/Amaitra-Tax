import type { SVGProps } from "react";
import { Cake, Heart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { groupSpecialDates, specialDayWhatsappHref, useSpecialDates } from "@/lib/special-dates";
import type { ClientRecord } from "@/lib/client-store";

function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0 0 20.464 3.488Z" />
    </svg>
  );
}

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
              {group.entries.map((entry) => {
                const client = clients.find((record) => record.id === entry.clientId);
                const whatsappHref = specialDayWhatsappHref(entry, client?.mobileNo ?? "");
                const whatsappLabel = `WhatsApp ${entry.occasion.toLowerCase()} greeting to ${entry.clientName}`;

                return (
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
                        <span className="block text-xs text-muted-foreground">
                          {entry.occasion}
                        </span>
                      </span>
                    </button>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-xs text-muted-foreground">
                        {entry.occurrence.toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                      {whatsappHref ? (
                        <Button asChild variant="outline" size="sm" aria-label={whatsappLabel}>
                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open WhatsApp with a pre-filled greeting"
                          >
                            <WhatsAppIcon className="text-positive" />
                            <span className="hidden sm:inline">WhatsApp</span>
                          </a>
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled
                          aria-label={`${whatsappLabel} (no mobile number recorded)`}
                          title="No mobile number recorded for this client"
                        >
                          <WhatsAppIcon className="text-muted-foreground/60" />
                          <span className="hidden sm:inline">WhatsApp</span>
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}
    </section>
  );
}
