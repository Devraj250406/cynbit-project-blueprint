import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "cynbit_admin";

/** Keep the no-password demo convenient locally, but fail closed in production. */
export function isDemoMode(): boolean {
  return process.env.NODE_ENV !== "production" && !process.env.ADMIN_PASSWORD;
}

/** The cookie holds a hash of the password, never the password itself. */
export function sessionToken(password: string): string {
  return createHash("sha256").update(`cynbit-admin:${password}`).digest("hex");
}

export function passwordMatches(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return isDemoMode();
  const a = Buffer.from(sessionToken(candidate));
  const b = Buffer.from(sessionToken(expected));
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function isAdmin(): Promise<boolean> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return isDemoMode();
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(sessionToken(expected));
  return a.length === b.length && timingSafeEqual(a, b);
}
