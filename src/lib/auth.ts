import { createServerFn } from "@tanstack/react-start";

export type LoginInput = {
  id: string;
  password: string;
};

export type LoginResult = { ok: true } | { ok: false; error: string };

export const loginFn = createServerFn({ method: "POST" })
  .validator((input: unknown): LoginInput => {
    const data = (input ?? {}) as Partial<LoginInput>;
    if (typeof data.id !== "string" || typeof data.password !== "string") {
      throw new Error("Invalid login ID or password.");
    }
    return { id: data.id, password: data.password };
  })
  .handler(async ({ data }): Promise<LoginResult> => {
    if (data.id !== "Admin" || data.password !== "Amitra2026") {
      return { ok: false, error: "Invalid login ID or password." };
    }

    const { createHash } = await import("node:crypto");
    const { setCookie } = await import("@tanstack/react-start/server");
    const token = createHash("sha256").update("am-admin-session-v1").digest("hex");

    setCookie("am_admin_session", token, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });

    return { ok: true };
  });

export const getSessionFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ role: "admin" } | null> => {
    const { getCookie } = await import("@tanstack/react-start/server");
    const value = getCookie("am_admin_session");
    if (!value) return null;

    const { createHash, timingSafeEqual } = await import("node:crypto");
    const expected = createHash("sha256").update("am-admin-session-v1").digest("hex");
    const encoder = new TextEncoder();
    const providedBytes = encoder.encode(value);
    const expectedBytes = encoder.encode(expected);
    if (providedBytes.length !== expectedBytes.length) return null;
    if (!timingSafeEqual(providedBytes, expectedBytes)) return null;

    return { role: "admin" };
  },
);

export const logoutFn = createServerFn({ method: "POST" }).handler(async () => {
  const { deleteCookie } = await import("@tanstack/react-start/server");
  deleteCookie("am_admin_session", {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
  });
  return { ok: true as const };
});
