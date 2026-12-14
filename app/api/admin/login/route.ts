import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/admin/api";
import { checkLogin, newSessionToken, sessionCookie } from "@/lib/admin/auth";
import { clearFailures, clientIp, isLocked, recordFailure } from "@/lib/admin/throttle";

export async function POST(req: Request) {
  if (!(await sameOrigin())) return new Response("Forbidden", { status: 403 });
  const ip = clientIp(req.headers);
  if (await isLocked(ip)) return NextResponse.redirect(new URL("/admin/login?error=locked", req.url), 303);

  const form = await req.formData();
  const ok = checkLogin(String(form.get("user") ?? ""), String(form.get("password") ?? ""));
  if (!ok) {
    await recordFailure(ip);
    await new Promise((r) => setTimeout(r, 700)); // slows down guessing
    return NextResponse.redirect(new URL("/admin/login?error=1", req.url), 303);
  }
  await clearFailures(ip);
  const res = NextResponse.redirect(new URL("/admin", req.url), 303);
  res.cookies.set(sessionCookie(newSessionToken()));
  return res;
}
