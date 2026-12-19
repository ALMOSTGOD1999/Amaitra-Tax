import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  BadgeIndianRupee,
  Bell,
  Check,
  ChevronDown,
  CircleHelp,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logoutFn } from "@/lib/auth";
import { ASSESSMENT_YEARS, useWorkspaceYears } from "@/lib/workspace-years";

type WorkspaceArea = "dashboard" | "clients" | "admin";

const navigation: {
  label: string;
  to: "/admin" | "/admin/uploads";
  area: WorkspaceArea;
  icon: typeof LayoutDashboard;
}[] = [
  { label: "Overview", to: "/admin", area: "dashboard", icon: LayoutDashboard },
  { label: "Daily work files", to: "/admin/uploads", area: "admin", icon: FileSpreadsheet },
];

export function WorkspaceShell({
  active,
  children,
  pageLabel,
}: {
  active: WorkspaceArea;
  children: ReactNode;
  pageLabel?: string;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { assessmentYear, setAssessmentYear } = useWorkspaceYears();
  const sectionLabel =
    pageLabel ?? navigation.find((item) => item.area === active)?.label ?? "Overview";

  const handleSignOut = async () => {
    await logoutFn();
    setMenuOpen(false);
    await navigate({ to: "/" });
  };

  const navContent = (
    <>
      <div className="flex h-[76px] items-center gap-3 border-b border-sidebar-border px-5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <BadgeIndianRupee className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold leading-tight">Arindam Maitra</p>
          <p className="mt-1 truncate text-xs text-muted-foreground">Tax Consultancy</p>
        </div>
      </div>

      <div className="px-3 pt-7">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          Practice
        </p>
        <nav aria-label="Main navigation" className="grid gap-1">
          {navigation.map(({ area, icon: Icon, label, to }) => {
            const selected = active === area;
            return (
              <Button
                key={area}
                asChild
                variant="ghost"
                className={`h-10 justify-start gap-3 px-3 text-sm ${selected ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground hover:text-foreground"}`}
                aria-current={selected ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <Link to={to}>
                  <Icon className="size-[17px]" aria-hidden="true" />
                  {label}
                </Link>
              </Button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-sidebar-border p-4">
        <div className="rounded-md bg-muted/70 p-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="w-full cursor-pointer rounded-sm text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                aria-label={`Assessment year ${assessmentYear}. Change assessment year`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">Assessment year</span>
                  <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
                </span>
                <span className="mt-1.5 block font-mono text-xs text-muted-foreground">
                  {assessmentYear}
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" side="top" className="w-[190px]">
              {ASSESSMENT_YEARS.map((year) => (
                <DropdownMenuItem
                  key={year}
                  onClick={() => setAssessmentYear(year)}
                  className="justify-between"
                >
                  {year}
                  {year === assessmentYear && <Check className="size-3.5" aria-hidden="true" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <div className="mt-3 flex items-center gap-2 border-t border-border pt-3 text-[11px] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-positive" />
            Sample client records
          </div>
        </div>
        <Button
          variant="ghost"
          className="mt-3 h-10 w-full justify-start gap-3 px-3 text-sm text-muted-foreground hover:text-foreground"
          onClick={handleSignOut}
        >
          <LogOut className="size-[17px]" aria-hidden="true" />
          Sign out
        </Button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[252px] flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        {navContent}
      </aside>

      {menuOpen && (
        <aside className="fixed inset-y-0 left-0 z-40 flex w-[276px] flex-col border-r border-sidebar-border bg-sidebar shadow-xl lg:hidden">
          <div className="absolute right-3 top-4 z-10">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close navigation"
              onClick={() => setMenuOpen(false)}
            >
              <X />
            </Button>
          </div>
          {navContent}
        </aside>
      )}

      <div className="lg:pl-[252px]">
        <header className="sticky top-0 z-10 flex h-[68px] items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur-sm sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Open navigation"
              onClick={() => setMenuOpen(true)}
            >
              <Menu />
            </Button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-muted-foreground sm:inline">Administration</span>
              <span className="hidden text-border sm:inline">/</span>
              <span className="truncate font-semibold">{sectionLabel}</span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="mr-2 hidden cursor-pointer items-center gap-1 rounded-sm border border-border bg-background px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:inline-flex"
                  aria-label={`AY ${assessmentYear}. Change assessment year`}
                >
                  AY {assessmentYear}
                  <ChevronDown className="size-3" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[160px]">
                {ASSESSMENT_YEARS.map((year) => (
                  <DropdownMenuItem
                    key={year}
                    onClick={() => setAssessmentYear(year)}
                    className="justify-between"
                  >
                    AY {year}
                    {year === assessmentYear && <Check className="size-3.5" aria-hidden="true" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" size="icon" aria-label="Help" title="Help">
              <CircleHelp />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              title="Notifications"
              className="relative"
            >
              <Bell />
              <span className="absolute right-2 top-2 size-1.5 rounded-full bg-warning" />
            </Button>
            <div className="ml-1 flex items-center gap-2 border-l border-border pl-3 sm:ml-2 sm:pl-4">
              <div className="flex size-8 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground">
                AM
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold leading-none">Administrator</p>
                <p className="mt-1 text-[10px] text-muted-foreground">Admin workspace</p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] px-4 py-7 sm:px-7 sm:py-8 xl:px-9">
          {children}
        </main>
      </div>
    </div>
  );
}
