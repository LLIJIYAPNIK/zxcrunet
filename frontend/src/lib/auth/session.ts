/**
 * Server-side access to the API on behalf of the signed-in user (Data Access Layer).
 * Reads the session cookie, so call these only inside a <Suspense> boundary (Cache Components).
 */
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import type { Me } from "@/lib/api/client";

export const SESSION_COOKIE = "zxc_session";
export const API_INTERNAL_URL = process.env.API_INTERNAL_URL ?? "http://localhost:8000";

export type ServerResult<T> = { status: number; data: T | null };

/** GET `path` from the API with the user's session cookie forwarded. */
export async function serverGet<T>(path: string): Promise<ServerResult<T>> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return { status: 401, data: null };
  const response = await fetch(`${API_INTERNAL_URL}${path}`, {
    headers: { Cookie: `${SESSION_COOKIE}=${token}` },
    cache: "no-store",
  });
  if (!response.ok) {
    if (response.status >= 500) throw new Error(`${path} failed: ${response.status}`);
    return { status: response.status, data: null };
  }
  return { status: response.status, data: (await response.json()) as T };
}

/** The signed-in user with plan limits, or null when there is no valid session. */
export async function getMe(): Promise<Me | null> {
  return (await serverGet<Me>("/api/auth/me")).data;
}

function verifyUrl(next: string): string {
  return next === "/app"
    ? "/app/verify-email"
    : `/app/verify-email?next=${encodeURIComponent(next)}`;
}

export async function requireMe(next = "/app"): Promise<Me> {
  const me = await getMe();
  if (!me) redirect(`/app/login?next=${encodeURIComponent(next)}`);
  if (!me.user.email_verified) redirect(verifyUrl(next));
  return me;
}

/** GET on behalf of the user; redirects unverified users to verification and guests to login. */
export async function requireData<T>(path: string, next: string): Promise<T | null> {
  const result = await serverGet<T>(path);
  if (result.status === 401) {
    redirect(`/app/login?next=${encodeURIComponent(next)}`);
  }
  if (result.status === 403) {
    const me = await getMe();
    if (me && !me.user.email_verified) redirect(verifyUrl(next));
    redirect(`/app/login?next=${encodeURIComponent(next)}`);
  }
  return result.data;
}

/** The admin panel: the owner, or a plain 404 for everybody else (it is not advertised). */
export async function requireOwner(next = "/admin"): Promise<Me> {
  const me = await requireMe(next);
  if (me.user.role !== "owner") notFound();
  return me;
}
