import { useEffect, useState } from "react";
import { Search, UserPlus, UsersRound } from "lucide-react";

import { ClientFormDialog } from "@/components/employee/client-form-dialog";
import { errorMessage, displayValue } from "@/components/employee/client-helpers";
import { useClients } from "@/components/employee/use-clients";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function ClientsView({
  onSelectClient,
  autoOpenAdd = false,
  onAutoOpenConsumed,
}: {
  onSelectClient: (id: string) => void;
  autoOpenAdd?: boolean;
  onAutoOpenConsumed?: () => void;
}) {
  const clientsQuery = useClients();
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (autoOpenAdd) {
      setNotice(null);
      setAddOpen(true);
      onAutoOpenConsumed?.();
    }
  }, [autoOpenAdd, onAutoOpenConsumed]);

  const clients = clientsQuery.data ?? [];
  const needle = search.trim().toLowerCase();
  const filtered = needle
    ? clients.filter((client) =>
        [client.clientName, client.panNo, client.fileNo].some((value) =>
          value.toLowerCase().includes(needle),
        ),
      )
    : clients;

  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Employee workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-normal sm:text-[28px]">Clients</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Client records available in your workspace.
          </p>
        </div>
        <Button
          type="button"
          variant="corporate"
          onClick={() => {
            setNotice(null);
            setAddOpen(true);
          }}
        >
          <UserPlus aria-hidden="true" />
          ADD CLIENT
        </Button>
      </div>

      {notice && (
        <p
          role="status"
          className="mb-4 rounded-md border border-border bg-muted/40 px-3 py-2 text-sm font-medium text-positive"
        >
          {notice}
        </p>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by client name, PAN or file no."
            aria-label="Search clients"
            className="pl-9"
          />
        </div>
        {clientsQuery.data && (
          <span className="text-xs text-muted-foreground">
            {filtered.length} of {clients.length} clients
          </span>
        )}
      </div>

      {clientsQuery.isLoading ? (
        <Card className="rounded-lg border-border shadow-none">
          <CardContent className="p-6 text-sm text-muted-foreground">Loading clients…</CardContent>
        </Card>
      ) : clientsQuery.isError ? (
        <Card className="rounded-lg border-border shadow-none">
          <CardContent role="alert" className="p-6 text-sm font-medium text-destructive">
            {errorMessage(clientsQuery.error, "Could not load clients.")}
          </CardContent>
        </Card>
      ) : clients.length === 0 ? (
        <Card className="rounded-lg border-border shadow-none">
          <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="flex size-11 items-center justify-center rounded-md bg-secondary text-primary">
              <UsersRound className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-base font-semibold">No clients yet.</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Add your first client to start building the client database.
            </p>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="rounded-lg border-border shadow-none">
          <CardContent className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
            <p className="text-base font-semibold">No clients match your search.</p>
            <Button type="button" variant="outline" size="sm" onClick={() => setSearch("")}>
              Clear search
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden rounded-lg border-border shadow-none">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/60 hover:bg-muted/60">
                <TableHead className="px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  SL NO
                </TableHead>
                <TableHead className="px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  FILE NO
                </TableHead>
                <TableHead className="px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  CLIENT NAME
                </TableHead>
                <TableHead className="px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  PAN
                </TableHead>
                <TableHead className="px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  TYPE
                </TableHead>
                <TableHead className="px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  MOBILE
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((client) => (
                <TableRow
                  key={client.id}
                  className="cursor-pointer"
                  onClick={() => onSelectClient(client.id)}
                >
                  <TableCell className="px-4 py-3 tabular-nums">{client.slNo}</TableCell>
                  <TableCell className="px-4 py-3 font-mono text-xs">
                    {displayValue(client.fileNo)}
                  </TableCell>
                  <TableCell className="px-4 py-3 font-medium">
                    <button
                      type="button"
                      className="cursor-pointer text-left hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelectClient(client.id);
                      }}
                    >
                      {client.clientName}
                    </button>
                  </TableCell>
                  <TableCell className="px-4 py-3 font-mono text-xs">
                    {displayValue(client.panNo)}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-xs">{displayValue(client.type)}</TableCell>
                  <TableCell className="px-4 py-3 text-xs">
                    {displayValue(client.mobileNo)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <ClientFormDialog
        mode="create"
        open={addOpen}
        onOpenChange={setAddOpen}
        onSaved={(client) => {
          setSearch("");
          setNotice(`Added ${client.clientName} (SL no ${client.slNo}).`);
        }}
      />
    </>
  );
}
