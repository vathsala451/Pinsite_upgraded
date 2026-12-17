import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  SiteAdditionalLocaleSchema,
  type WebsiteConfig,
} from "@/lib/ai/schema";
import {
  AiTranslationError,
  translateWebsiteOwnerContent,
} from "@/lib/ai/translate";
import { requireApiUser } from "@/lib/auth/guards";
import {
  checkTranslationAllowed,
  getUsage,
  recordTranslation,
} from "@/lib/auth/limits";
import { db } from "@/lib/db";
import { places, sites } from "@/lib/db/schema";
import type { PlaceDetails } from "@/lib/places/types";
import { invalidateSiteCache } from "@/lib/site/loadSite";

export const dynamic = "force-dynamic";

const TranslateRequestSchema = z.object({
  targetLocale: SiteAdditionalLocaleSchema,
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;
  const { id } = await context.params;

  const body = await request.json().catch(() => null);
  const parsed = TranslateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Unsupported target language." },
      { status: 400 }
    );
  }

  const limitErr = await checkTranslationAllowed(auth.user.id);
  if (limitErr) {
    return NextResponse.json({ ok: false, error: limitErr }, { status: 429 });
  }

  const rows = await db
    .select()
    .from(sites)
    .where(and(eq(sites.id, id), eq(sites.userId, auth.user.id)))
    .limit(1);
  const site = rows[0];
  if (!site) {
    return NextResponse.json(
      { ok: false, error: "Site not found." },
      { status: 404 }
    );
  }

  const config = site.config as WebsiteConfig;
  const placeRows = await db
    .select()
    .from(places)
    .where(eq(places.placeId, site.placeId))
    .limit(1);
  const place = placeRows[0]?.rawDetails as PlaceDetails | undefined;

  try {
    const { translation } = await translateWebsiteOwnerContent({
      config,
      place,
      targetLocale: parsed.data.targetLocale,
      siteId: site.id,
      userId: auth.user.id,
    });

    await recordTranslation(auth.user.id);
    const usage = await getUsage(auth.user.id);

    const updatedConfig: WebsiteConfig = {
      ...config,
      translations: {
        ...(config.translations ?? {}),
        [parsed.data.targetLocale]: translation,
      },
    };

    await db
      .update(sites)
      .set({
        config: updatedConfig,
        updatedAt: Date.now(),
      })
      .where(and(eq(sites.id, id), eq(sites.userId, auth.user.id)));

    invalidateSiteCache(site.slug);

    return NextResponse.json({
      ok: true,
      targetLocale: parsed.data.targetLocale,
      translation,
      usage,
    });
  } catch (err) {
    if (err instanceof AiTranslationError) {
      return NextResponse.json(
        { ok: false, error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Translation request failed." },
      { status: 500 }
    );
  }
}
