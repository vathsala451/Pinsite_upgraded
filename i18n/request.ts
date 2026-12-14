import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db, ensureDbReady } from "@/lib/db";
import { users } from "@/lib/db/schema";
import {
  DEFAULT_APP_LOCALE,
  isSupportedAppLocale,
  LOCALE_COOKIE_NAME,
  normalizeAppLocale,
  type AppLocale,
} from "./config";

export async function resolveAppLocale(): Promise<AppLocale> {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  if (rawCookie && isSupportedAppLocale(rawCookie)) {
    return rawCookie;
  }

  try {
    const user = await getCurrentUser();
    if (user) {
      await ensureDbReady();
      const rows = await db
        .select({ preferredLocale: users.preferredLocale })
        .from(users)
        .where(eq(users.id, user.id))
        .limit(1);
      const pref = rows[0]?.preferredLocale;
      if (pref && isSupportedAppLocale(pref)) {
        return pref;
      }
    }
  } catch {
    // Fallback cleanly to default English locale during static rendering or DB unavailability
  }

  return normalizeAppLocale(rawCookie ?? DEFAULT_APP_LOCALE);
}

export default getRequestConfig(async () => {
  const locale = await resolveAppLocale();
  const messages = (await import(`../messages/${locale}.json`)).default;

  return {
    locale,
    messages,
  };
});
