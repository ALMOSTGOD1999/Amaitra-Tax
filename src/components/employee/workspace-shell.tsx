import { type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { BadgeIndianRupee, LayoutDashboard, LogOut, ShieldCheck, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { logoutFn } from "@/lib/auth";

export type EmployeeView = "overview" | "clients";

const navigation: {
  view: EmployeeView;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { view: "overview", label: "Overview", icon: LayoutDashboard },
  { view: "clients", label: "Clients", icon: Users },
];

function BrandMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex size-10 shrink-0 items-center justify-center rounded-md ${
          inverse
            ? "bg-sidebar-primary text-sidebar-primary-foreground"
            : "bg-primary text-primary-foreground"
        }`}
      >
        <BadgeIndianRupee className="size-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold leading-tight">Arindam Maitra</p>
        <p className="mt-1 truncate text-xs text-muted-foreground">Tax Consultancy</p>
      </div>
    </div>
  );
}

export function EmployeeWorkspaceShell({
  active,
  employeeName,
  onViewChange,
  children,
}: {
  active: EmployeeView;
  employeeName: string;
  onViewChange: (view: EmployeeView) => void;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const activeLabel = navigation.find((item) => item.view === active)?.label ?? "Overview";

  const handleSignOut = async () => {
    await logoutFn();
    await navigate({ to: "/login" });
  };

  function navButton(view: EmployeeView, label: string, icon: ReactNode, compact = false) {
    const isActive = view === active;
    return (
      <Button
        key={view}
        variant="ghost"
        className={
          compact
            ? `h-10 min-w-0 flex-1 justify-center gap-1 rounded-md border-b-2 px-1 text-foreground hover:bg-accent hover:text-accent-foreground ${
                isActive ? "border-primary bg-primary/10 text-primary" : "border-transparent"
              }`
            : `h-10 w-full justify-start gap-3 rounded-md px-3 text-sm ${
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`
        }
        aria-current={isActive ? "page" : undefined}
        onClick={() => onViewChange(view)}
      >
        {icon}
        <span>{label}</span>
      </Button>
    );
  }

  return (
    <div className="min-h-svh bg-background text-foreground md:grid md:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="hidden min-h-svh flex-col bg-sidebar px-4 py-5 text-sidebar-foreground md:flex">
        <div className="px-2">
          <BrandMark inverse />
        </div>
        <div className="mt-10 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-sidebar-foreground/55">
          Workspace
        </div>
        <nav aria-label="Main navigation" className="mt-3 space-y-1">
          {navigation.map(({ icon: Icon, label, view }) =>
            navButton(view, label, <Icon aria-hidden="true" />),
          )}
        </nav>
        <div className="mt-auto rounded-lg border border-sidebar-border bg-sidebar-accent/70 p-4">
          <div className="flex items-center gap-2 text-sidebar-primary">
            <ShieldCheck className="size-4" aria-hidden="true" />
            <span className="text-xs font-medium">Private workspace</span>
          </div>
          <p className="mt-2 text-xs leading-5 text-sidebar-foreground/65">
            Client access follows your office role.
          </p>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 border-b border-border bg-background/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-9">
          <div className="flex min-h-11 items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="md:hidden">
                <BrandMark />
              </div>
              <div className="hidden min-w-0 md:block">
                <p className="text-xs text-muted-foreground">Employee workspace</p>
                <h1 className="truncate text-base font-semibold text-foreground">{activeLabel}</h1>
              </div>
            </div>
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <div className="min-w-0 text-right">
                <p className="max-w-32 truncate text-xs font-medium text-foreground sm:max-w-48">
                  {employeeName}
                </p>
                <p className="mt-1 hidden text-[11px] text-muted-foreground sm:block">Employee</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="shrink-0 gap-1.5"
                onClick={handleSignOut}
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut aria-hidden="true" />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            </div>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto md:hidden">
            {navigation.map(({ icon: Icon, label, view }) =>
              navButton(view, label, <Icon aria-hidden="true" />, true),
            )}
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-9">{children}</main>
      </div>
    </div>
  );
}
