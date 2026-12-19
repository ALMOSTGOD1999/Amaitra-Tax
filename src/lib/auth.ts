import { createServerFn } from "@tanstack/react-start";

export type LoginInput = {
  id: string;
  password: string;
};

export type SessionRole = "admin" | "employee";

export type Session = {
  role: SessionRole;
  id: string;
  name: string;
};

export type LoginResult =
  { ok: true; role: SessionRole; id: string; name: string } | { ok: false; error: string };

const SESSION_COOKIE = "am_session";
const LEGACY_COOKIE = "am_admin_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

async function signSessionToken(role: SessionRole, id: string): Promise<string> {
  const { createHmac } = await import("node:crypto");
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE;
  const message = `v2.${role}.${id}.${exp}`;
  const hmac = createHmac("sha256", "am-session-sign-v1").update(message).digest("hex");
  return `${message}.${hmac}`;
}

async function parseSessionToken(token: string): Promise<{ role: SessionRole; id: string } | null> {
  const parts = token.split(".");
  if (parts.length < 5 || parts[0] !== "v2") return null;

  const hmac = parts[parts.length - 1] ?? "";
  const exp = parts[parts.length - 2] ?? "";
  const rolePart = parts[1];
  const id = parts.slice(2, -2).join(".");
  if ((rolePart !== "admin" && rolePart !== "employee") || !id) return null;
  if (!/^\d+$/.test(exp) || !/^[0-9a-f]{64}$/i.test(hmac)) return null;

  const { createHmac, timingSafeEqual } = await import("node:crypto");
  const message = `v2.${rolePart}.${id}.${exp}`;
  const expected = createHmac("sha256", "am-session-sign-v1").update(message).digest("hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  const providedBuffer = Buffer.from(hmac, "hex");
  if (expectedBuffer.length !== providedBuffer.length) return null;
  if (!timingSafeEqual(expectedBuffer, providedBuffer)) return null;

  const expNumber = Number(exp);
  if (!Number.isFinite(expNumber) || expNumber <= Math.floor(Date.now() / 1000)) return null;

  return { role: rolePart, id };
}

// Resolves a session cookie token to a session. Runs only inside server fn
// handlers; it never touches @tanstack/react-start/server itself so this
// module stays import-safe for client bundles (TanStack import protection
// only allows that specifier lexically within createServerFn().handler()).
async function resolveSession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;

  const payload = await parseSessionToken(token);
  if (!payload) return null;

  if (payload.role === "admin") {
    if (payload.id !== "Admin") return null;
    return { role: "admin", id: "Admin", name: "Admin" };
  }

  const { listEmployees } = await import("./employee-store");
  const employees = await listEmployees();
  const employee = employees.find((item) => item.id.toLowerCase() === payload.id.toLowerCase());
  if (!employee || !employee.active) return null;

  return { role: "employee", id: employee.id, name: employee.name };
}

export async function requireAdminSession(): Promise<Session> {
  const session = await getSessionFn();
  if (!session || session.role !== "admin") {
    throw new Error("Admin access required.");
  }
  return session;
}

export const loginFn = createServerFn({ method: "POST" })
  .validator((input: unknown): LoginInput => {
    const data = (input ?? {}) as Partial<LoginInput>;
    if (typeof data.id !== "string" || typeof data.password !== "string") {
      throw new Error("Invalid login ID or password.");
    }
    return { id: data.id, password: data.password };
  })
  .handler(async ({ data }): Promise<LoginResult> => {
    const { deleteCookie, setCookie } = await import("@tanstack/react-start/server");

    const establishSession = async (role: SessionRole, id: string): Promise<void> => {
      const token = await signSessionToken(role, id);
      setCookie(SESSION_COOKIE, token, {
        httpOnly: true,
        path: "/",
        sameSite: "lax",
        maxAge: SESSION_MAX_AGE,
      });
      deleteCookie(LEGACY_COOKIE, {
        httpOnly: true,
        path: "/",
        sameSite: "lax",
      });
    };

    if (data.id === "Admin" && data.password === "Amitra2026") {
      await establishSession("admin", "Admin");
      return { ok: true, role: "admin", id: "Admin", name: "Admin" };
    }

    const { verifyEmployee } = await import("./employee-store");
    const employee = await verifyEmployee(data.id, data.password);
    if (!employee) {
      return { ok: false, error: "Invalid login ID or password." };
    }

    await establishSession("employee", employee.id);
    return { ok: true, role: "employee", id: employee.id, name: employee.name };
  });

export const getSessionFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<Session | null> => {
    const { getCookie } = await import("@tanstack/react-start/server");
    return resolveSession(getCookie(SESSION_COOKIE));
  },
);

export const logoutFn = createServerFn({ method: "POST" }).handler(async () => {
  const { deleteCookie } = await import("@tanstack/react-start/server");
  for (const name of [SESSION_COOKIE, LEGACY_COOKIE]) {
    deleteCookie(name, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
    });
  }
  return { ok: true as const };
});
