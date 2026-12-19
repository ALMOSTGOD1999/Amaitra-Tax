import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSessionFn, loginFn } from "@/lib/auth";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/login")({
  beforeLoad: async () => {
    const session = await getSessionFn();
    if (session?.role === "admin") throw redirect({ to: "/admin" });
    if (session?.role === "employee") throw redirect({ to: "/employee" });
  },
  head: () =>
    pageHead(
      "Login | Staff workspace",
      "Sign in to the staff workspace for Arindam Maitra Tax Consultancy.",
    ),
  component: LoginPage,
});

function LoginPage() {
  const router = useRouter();
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await loginFn({ data: { id: loginId, password } });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      await router.navigate({ to: result.role === "admin" ? "/admin" : "/employee" });
    } catch {
      setError("Invalid login ID or password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="section">
      <div className="wrap">
        <div className="mx-auto w-full max-w-md border border-border bg-card p-8 shadow-sm">
          <div className="eyebrow">Staff workspace</div>
          <h1 className="section-heading mt-4 text-3xl">Login</h1>
          <p className="section-intro text-sm">
            Sign in to manage client records and daily work files.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="login-id">Login ID</Label>
              <Input
                id="login-id"
                name="id"
                autoComplete="username"
                required
                value={loginId}
                onChange={(event) => setLoginId(event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="login-password">Password</Label>
              <div className="relative">
                <Input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  className="pr-10"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Eye aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            {error && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" variant="corporate" disabled={submitting} className="w-full">
              <LockKeyhole aria-hidden="true" />
              {submitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
