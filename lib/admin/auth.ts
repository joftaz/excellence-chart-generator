import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// One shared username and password for the whole team (decision of 2026-12-10), set in the environment:
// ADMIN_USER and ADMIN_PASSWORD. The login cookie is signed with a key derived from them,
// so changing the password signs everybody out.
const COOKIE = "admin_session";
const MAX_AGE_S = 60 * 60 * 24 * 7;

const signingKey = () => createHmac("sha256", "excellence-admin-session").update(`${process.env.ADMIN_USER}\n${process.env.ADMIN_PASSWORD}`).digest();
const sign = (value: string) => createHmac("sha256", signingKey()).update(value).digest("hex");

function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export const adminConfigured = () => Boolean(process.env.ADMIN_USER && process.env.ADMIN_PASSWORD);

export function checkLogin(user: string, password: string): boolean {
  if (!adminConfigured()) return false;
  // Both comparisons always run, so timing does not tell which part was wrong.
  const okUser = same(user, process.env.ADMIN_USER!);
  const okPassword = same(password, process.env.ADMIN_PASSWORD!);
  return okUser && okPassword;
}

export function newSessionToken(): string {
  const expires = String(Date.now() + MAX_AGE_S * 1000);
  return `${expires}.${sign(expires)}`;
}

export const sessionCookie = (token: string) => ({ name: COOKIE, value: token, httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE_S });

export function validToken(token: string | undefined): boolean {
  if (!token || !adminConfigured()) return false;
  const [expires, mac] = token.split(".");
  return Boolean(expires && mac && same(mac, sign(expires)) && Number(expires) > Date.now());
}

export async function isAdmin(): Promise<boolean> {
  return validToken((await cookies()).get(COOKIE)?.value);
}

/** For pages: send visitors without a session to the login page. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

export const COOKIE_NAME = COOKIE;
