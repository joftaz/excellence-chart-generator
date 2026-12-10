import { NextResponse } from "next/server";
import { checkLogin, newSessionToken, sessionCookie } from "@/lib/admin/auth";

export async function POST(req: Request) {
  const form = await req.formData();
  const ok = checkLogin(String(form.get("user") ?? ""), String(form.get("password") ?? ""));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 700)); // slows down guessing
    return NextResponse.redirect(new URL("/admin/login?error=1", req.url), 303);
  }
  const res = NextResponse.redirect(new URL("/admin", req.url), 303);
  res.cookies.set(sessionCookie(newSessionToken()));
  return res;
}
