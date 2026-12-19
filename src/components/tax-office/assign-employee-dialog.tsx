import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Trash2, UserCheck, UserPlus, UserX } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { EmployeeSummary } from "@/lib/employee-store";
import {
  createEmployeeFn,
  deleteEmployeeFn,
  listEmployeesFn,
  resetEmployeePasswordFn,
  setEmployeeActiveFn,
} from "@/lib/staff";

const STAFF_QUERY_KEY = ["staff", "employees"] as const;

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function formatCreated(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function AssignEmployeeDialog() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [resetTarget, setResetTarget] = useState<EmployeeSummary | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [resetError, setResetError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EmployeeSummary | null>(null);

  const employeesQuery = useQuery({
    queryKey: STAFF_QUERY_KEY,
    queryFn: () => listEmployeesFn(),
    enabled: open,
  });

  const invalidateStaff = () => queryClient.invalidateQueries({ queryKey: STAFF_QUERY_KEY });

  const createMutation = useMutation({
    mutationFn: (input: { id: string; name: string; password: string }) =>
      createEmployeeFn({ data: input }),
    onSuccess: (employee) => {
      setId("");
      setName("");
      setPassword("");
      setCreateError(null);
      setRowError(null);
      setNotice(`Assigned ${employee.name} (${employee.id}).`);
      void invalidateStaff();
    },
    onError: (error) => {
      setNotice(null);
      setCreateError(errorMessage(error, "Could not assign employee."));
    },
  });

  const resetMutation = useMutation({
    mutationFn: (input: { id: string; password: string }) =>
      resetEmployeePasswordFn({ data: input }),
    onSuccess: (employee) => {
      setResetTarget(null);
      setResetPassword("");
      setResetError(null);
      setRowError(null);
      setNotice(`Password updated for ${employee.name}.`);
      void invalidateStaff();
    },
    onError: (error) => setResetError(errorMessage(error, "Could not reset password.")),
  });

  const activeMutation = useMutation({
    mutationFn: (input: { id: string; active: boolean }) => setEmployeeActiveFn({ data: input }),
    onSuccess: (employee) => {
      setRowError(null);
      setNotice(`${employee.name} is now ${employee.active ? "active" : "inactive"}.`);
      void invalidateStaff();
    },
    onError: (error) => setRowError(errorMessage(error, "Could not update status.")),
  });

  const deleteMutation = useMutation({
    mutationFn: (input: { id: string }) => deleteEmployeeFn({ data: input }),
    onSuccess: () => {
      setDeleteTarget(null);
      setRowError(null);
      void invalidateStaff();
    },
    onError: (error) => {
      setDeleteTarget(null);
      setRowError(errorMessage(error, "Could not delete employee."));
    },
  });

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateError(null);
    setNotice(null);
    createMutation.mutate({ id, name, password });
  }

  function handleReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!resetTarget) return;
    setResetError(null);
    resetMutation.mutate({ id: resetTarget.id, password: resetPassword });
  }

  const employees = employeesQuery.data ?? [];

  return (
    <>
      <Button type="button" variant="corporate" onClick={() => setOpen(true)}>
        <UserPlus aria-hidden="true" />
        Assign employee
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-[calc(100vw-2rem)] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Assign employee</DialogTitle>
            <DialogDescription>
              Create staff login IDs for the workspace. Employees sign in from the same login page.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleCreate}
            className="grid gap-4 rounded-lg border border-border bg-muted/30 p-4"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="employee-id">Employee ID</Label>
                <Input
                  id="employee-id"
                  name="id"
                  required
                  minLength={2}
                  autoComplete="off"
                  value={id}
                  onChange={(event) => setId(event.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="employee-name">Name</Label>
                <Input
                  id="employee-name"
                  name="name"
                  required
                  autoComplete="off"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="employee-password">Password</Label>
              <Input
                id="employee-password"
                name="password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <p className="text-xs text-muted-foreground">Use at least 6 characters.</p>
            </div>
            {createError && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {createError}
              </p>
            )}
            <div className="flex justify-end">
              <Button type="submit" variant="corporate" disabled={createMutation.isPending}>
                <UserPlus aria-hidden="true" />
                {createMutation.isPending ? "Assigning…" : "Assign employee"}
              </Button>
            </div>
          </form>

          {notice && (
            <p role="status" className="text-sm font-medium text-positive">
              {notice}
            </p>
          )}

          <div>
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold">Employees</h3>
              <span className="text-xs text-muted-foreground">
                {employeesQuery.data ? `${employees.length} total` : ""}
              </span>
            </div>
            {rowError && (
              <p role="alert" className="mt-2 text-sm font-medium text-destructive">
                {rowError}
              </p>
            )}
            {employeesQuery.isLoading ? (
              <p className="mt-4 text-sm text-muted-foreground">Loading employees…</p>
            ) : employeesQuery.isError ? (
              <p role="alert" className="mt-4 text-sm font-medium text-destructive">
                {errorMessage(employeesQuery.error, "Could not load employees.")}
              </p>
            ) : employees.length === 0 ? (
              <p className="mt-4 rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No employees yet.
              </p>
            ) : (
              <div className="mt-3 rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="px-3">Employee ID</TableHead>
                      <TableHead className="px-3">Name</TableHead>
                      <TableHead className="px-3">Status</TableHead>
                      <TableHead className="px-3">Created</TableHead>
                      <TableHead className="px-3 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {employees.map((employee) => (
                      <TableRow key={employee.id}>
                        <TableCell className="px-3 font-mono text-xs">{employee.id}</TableCell>
                        <TableCell className="px-3 font-medium">{employee.name}</TableCell>
                        <TableCell className="px-3">
                          <Badge
                            variant="outline"
                            className={
                              employee.active
                                ? "border-transparent bg-positive/10 text-positive"
                                : "border-border bg-muted text-muted-foreground"
                            }
                          >
                            {employee.active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="whitespace-nowrap px-3 text-xs text-muted-foreground">
                          {formatCreated(employee.createdAt)}
                        </TableCell>
                        <TableCell className="px-3">
                          <div className="flex flex-wrap justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setResetTarget(employee);
                                setResetPassword("");
                                setResetError(null);
                              }}
                            >
                              <KeyRound aria-hidden="true" />
                              Reset password
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={activeMutation.isPending}
                              onClick={() =>
                                activeMutation.mutate({
                                  id: employee.id,
                                  active: !employee.active,
                                })
                              }
                            >
                              {employee.active ? (
                                <UserX aria-hidden="true" />
                              ) : (
                                <UserCheck aria-hidden="true" />
                              )}
                              {employee.active ? "Deactivate" : "Activate"}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              onClick={() => {
                                setDeleteTarget(employee);
                                setRowError(null);
                              }}
                            >
                              <Trash2 aria-hidden="true" />
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={resetTarget !== null}
        onOpenChange={(next) => {
          if (!next) {
            setResetTarget(null);
            setResetPassword("");
            setResetError(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reset password</DialogTitle>
            <DialogDescription>
              Set a new password for {resetTarget?.name ?? "this employee"}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReset} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="reset-password">New password</Label>
              <Input
                id="reset-password"
                name="password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={resetPassword}
                onChange={(event) => setResetPassword(event.target.value)}
              />
              <p className="text-xs text-muted-foreground">Use at least 6 characters.</p>
            </div>
            {resetError && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {resetError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setResetTarget(null);
                  setResetPassword("");
                  setResetError(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="corporate" disabled={resetMutation.isPending}>
                {resetMutation.isPending ? "Updating…" : "Update password"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(next) => {
          if (!next) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete employee?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget
                ? `Remove ${deleteTarget.name} (${deleteTarget.id}). They will no longer be able to sign in.`
                : "This employee will no longer be able to sign in."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={buttonVariants({ variant: "destructive" })}
              disabled={deleteMutation.isPending}
              onClick={() => {
                if (deleteTarget) deleteMutation.mutate({ id: deleteTarget.id });
              }}
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
