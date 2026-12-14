import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { APP_LOCALES, LOCALE_COOKIE_NAME } from "@/i18n/config";
import { getCurrentUser } from "@/lib/auth/session";
import { db, ensureDbReady } from "@/lib/db";
import { users } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

const LocaleBodySchema = z.object({
  locale: z.enum(APP_LOCALES),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = LocaleBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Unsupported language." },
      { status: 400 }
    );
  }

  const locale = parsed.data.locale;
  const user = await getCurrentUser().catch(() => null);
  if (user) {
    await ensureDbReady();
    await db
      .update(users)
      .set({ preferredLocale: locale, updatedAt: Date.now() })
      .where(eq(users.id, user.id));
  }

  const res = NextResponse.json({ ok: true, locale });
  res.cookies.set(LOCALE_COOKIE_NAME, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    httpOnly: false,
  });
  return res;
}
