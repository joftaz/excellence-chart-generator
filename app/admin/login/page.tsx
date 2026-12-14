import { adminConfigured } from "@/lib/admin/auth";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <form action="/api/admin/login" method="post" className="mx-auto flex max-w-[360px] flex-col gap-4">
      <h1 className="font-display text-[36px] font-normal leading-tight tracking-normal text-slate">כניסה לניהול</h1>
      {!adminConfigured() && <p role="alert" className="text-[#b42318]">הכניסה לא הוגדרה בשרת (ADMIN_USER, ADMIN_PASSWORD).</p>}
      {error === "locked" && <p role="alert" className="text-[#b42318]">יותר מדי ניסיונות. אפשר לנסות שוב בעוד 15 דקות.</p>}
      {error === "1" && <p role="alert" className="text-[#b42318]">שם משתמש או סיסמה שגויים</p>}
      <label className="flex flex-col gap-1">שם משתמש
        <input name="user" autoComplete="username" required className="h-[50px] rounded-[10px] border-2 border-black px-3" />
      </label>
      <label className="flex flex-col gap-1">סיסמה
        <input name="password" type="password" autoComplete="current-password" required className="h-[50px] rounded-[10px] border-2 border-black px-3" />
      </label>
      <button type="submit" className="h-[50px] rounded-[10px] bg-charcoal font-display text-[22px] tracking-normal text-white">כניסה</button>
    </form>
  );
}
