import { NextResponse } from "next/server";
import {
  exchangeCodeForProfile,
  getRequestAppUrl,
  isGoogleAuthConfigured,
  upsertGoogleUser,
} from "@/lib/auth/google";
import {
  OAUTH_COOKIE,
  createSession,
  safeNextPath,
  verifyPayload,
} from "@/lib/auth/session";

export const dynamic = "force-dynamic";

function fail(code: string, next: string, appUrl: string) {
  const res = NextResponse.redirect(
    `${appUrl}/signin?error=${code}&next=${encodeURIComponent(next)}`
  );
  res.cookies.set(OAUTH_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const appUrl = getRequestAppUrl(request);
  const cookieHeader = request.headers.get("cookie") ?? "";
  const raw = cookieHeader
    .split(/;\s*/)
    .find((c) => c.startsWith(`${OAUTH_COOKIE}=`))
    ?.slice(OAUTH_COOKIE.length + 1);
  const saved = verifyPayload<{ state?: string; next?: string }>(raw);
  const next = safeNextPath(saved?.next);

  if (!isGoogleAuthConfigured()) return fail("not_configured", next, appUrl);
  if (url.searchParams.get("error")) return fail("cancelled", next, appUrl);

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code || !state || !saved?.state || saved.state !== state) {
    return fail("state", next, appUrl);
  }

  try {
    const profile = await exchangeCodeForProfile(code, appUrl);
    const userId = await upsertGoogleUser(profile);
    await createSession(userId, appUrl);
  } catch (err) {
    console.error("[Pinsite auth] Google sign-in failed:", err);
    return fail("failed", next, appUrl);
  }

  const res = NextResponse.redirect(`${appUrl}${next}`);
  res.cookies.set(OAUTH_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
