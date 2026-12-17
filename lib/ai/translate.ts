import {
  createAiClient,
  formatAiRequestError,
  stripJsonFences,
} from "./client.ts";
import {
  SiteTranslationSchema,
  type SiteTranslation,
  type WebsiteConfig,
} from "./schema.ts";
import {
  computeSourceContentHash,
  SITE_LOCALE_META,
  type SiteAdditionalLocale,
} from "../site/languages.ts";
import type { PlaceDetails } from "../places/types.ts";
import { getSiteStrings } from "../site/strings.ts";

export class AiTranslationError extends Error {
  code: "MISSING_AI_KEY" | "INVALID_AI_OUTPUT" | "AI_REQUEST_FAILED";
  status: number;

  constructor(
    message: string,
    code: AiTranslationError["code"],
    status = 500
  ) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

/**
 * Extracts ONLY owner-controlled copy for AI translation.
 * Never includes Google-sourced business names, addresses, reviews, ratings,
 * photo attributions, or dish/brand names (service.name).
 */
export function buildTranslationSourcePayload(
  config: WebsiteConfig,
  place?: PlaceDetails
) {
  return {
    seoTitle: config.seo.title,
    seoDescription: config.seo.description,
    ...(place
      ? {
          businessName: place.displayName?.text ?? "",
          categoryLabel: place.primaryTypeDisplayName?.text ?? "",
          formattedAddress: place.formattedAddress ?? "",
          shortAddress: place.shortFormattedAddress ?? "",
        }
      : {}),
    heroHeadline: config.hero.headline,
    heroSubheadline: config.hero.subheadline,
    heroPrimaryCtaLabel: config.hero.primaryCta.label,
    aboutHeading: config.about.heading,
    aboutBody: config.about.body,
    highlights: config.highlights.map((h) => ({
      label: h.label,
      ...(h.description ? { description: h.description } : {}),
    })),
    services: config.services.map((s) => ({
      ...(place ? { name: s.name } : {}),
      description: s.description ?? "",
    })),
    copy: config.copy ?? {},
    customSections: (config.customSections ?? []).map((cs) => ({
      id: cs.id,
      ...(cs.eyebrow ? { eyebrow: cs.eyebrow } : {}),
      heading: cs.heading,
      ...(cs.body ? { body: cs.body } : {}),
      ...(cs.ctaLabel ? { ctaLabel: cs.ctaLabel } : {}),
      ...(cs.items
        ? {
            items: cs.items.map((it) => ({
              title: it.title,
              ...(it.description ? { description: it.description } : {}),
            })),
          }
        : {}),
    })),
    policies: (config.ownerInputs?.policies ?? []).map((p) => ({
      question: p.question,
      answer: p.answer,
    })),
    whatsappMessage: config.ownerInputs?.whatsappMessage ?? "",
  };
}

function parseJsonObjectFromAi(raw: string): Record<string, unknown> | null {
  const cleaned = stripJsonFences(raw);
  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        const sliced = JSON.parse(cleaned.slice(start, end + 1));
        if (sliced && typeof sliced === "object" && !Array.isArray(sliced)) {
          return sliced as Record<string, unknown>;
        }
      } catch {
        return null;
      }
    }
  }
  return null;
}

export async function translateWebsiteOwnerContent(params: {
  config: WebsiteConfig;
  place?: PlaceDetails;
  targetLocale: SiteAdditionalLocale;
  siteId?: string;
  userId?: string;
}): Promise<{ translation: SiteTranslation; provider: string }> {
  const { config, place, targetLocale, siteId, userId } = params;
  const ai = createAiClient();
  if (!ai) {
    throw new AiTranslationError(
      "No AI API key configured. Add OPENAI_API_KEY or GEMINI_API_KEY to .env to run AI translations.",
      "MISSING_AI_KEY",
      500
    );
  }
  const { client, model, provider } = ai;
  const meta = SITE_LOCALE_META[targetLocale];
  const sourcePayload = buildTranslationSourcePayload(config, place);

  const system = `You are a professional website localization translator for local small businesses.
Translate ALL JSON string values from English into ${meta.english} (${meta.native}, script/locale "${targetLocale}").
STRICT RULES:
1. Return ONLY valid JSON matching the exact input structure.
2. Translate every text field including businessName (transliterate/translate naturally into ${meta.native}), categoryLabel, formattedAddress, shortAddress, highlights (translate short tags like Dine-in/Takeout/Delivery too), and services names & descriptions.
3. Preserve URLs, phone numbers, numbers, array lengths, object keys, and customSections[].id values.
4. Keep translations natural, clear, and concise so buttons and headings fit mobile screens.
5. Never invent facts, prices, awards, or claims not present in the source.`;

  const userPrompt = JSON.stringify(sourcePayload);

  let parsedRaw: Record<string, unknown> | null = null;
  for (let jsonAttempt = 0; jsonAttempt < 2 && !parsedRaw; jsonAttempt++) {
    let rawContent = "";
    try {
      const completion = await client.chat.completions.create({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
      });
      rawContent = completion.choices[0]?.message?.content ?? "";
    } catch (err) {
      if (jsonAttempt === 1 || !parsedRaw) {
        throw new AiTranslationError(
          formatAiRequestError(err),
          "AI_REQUEST_FAILED",
          502
        );
      }
    }
    parsedRaw = parseJsonObjectFromAi(rawContent);
  }

  if (!parsedRaw) {
    throw new AiTranslationError(
      "AI translation did not return valid JSON.",
      "INVALID_AI_OUTPUT",
      502
    );
  }

  let translatedReviews: string[] | undefined;
  const sourceReviews = (place?.reviews ?? [])
    .slice(0, 6)
    .map((r) => (r.text?.text || r.originalText?.text || "").slice(0, 600));
  if (sourceReviews.some((r) => r.trim().length > 0)) {
    try {
      const revCompletion = await client.chat.completions.create({
        model,
        messages: [
          {
            role: "system",
            content: `Translate each string in the JSON "reviews" array into ${meta.english} (${meta.native}). Return ONLY valid JSON: {"reviews": [...] } with the exact same array length.`,
          },
          { role: "user", content: JSON.stringify({ reviews: sourceReviews }) },
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
      });
      const revParsed = parseJsonObjectFromAi(
        revCompletion.choices[0]?.message?.content ?? ""
      );
      if (Array.isArray(revParsed?.reviews)) {
        translatedReviews = sourceReviews.map((orig, idx) => {
          const item = (revParsed.reviews as unknown[])[idx];
          return typeof item === "string" && item.trim()
            ? item.trim().slice(0, 2000)
            : orig;
        });
      }
    } catch {
      // Keep core translation even if optional review batch fails
    }
  }

  const strings = getSiteStrings(targetLocale, config.template);
  const candidate: SiteTranslation = {
    enabled: config.translations?.[targetLocale]?.enabled ?? true,
    // Always requires owner review before publishing
    reviewed: false,
    sourceHash: computeSourceContentHash(config),
    translatedAt: Date.now(),
    ...(typeof parsedRaw.seoTitle === "string"
      ? { seoTitle: parsedRaw.seoTitle.slice(0, 160) }
      : {}),
    ...(typeof parsedRaw.seoDescription === "string"
      ? { seoDescription: parsedRaw.seoDescription.slice(0, 320) }
      : {}),
    ...(typeof parsedRaw.businessName === "string" && parsedRaw.businessName.trim()
      ? { businessName: parsedRaw.businessName.trim().slice(0, 160) }
      : {}),
    ...(typeof parsedRaw.categoryLabel === "string" && parsedRaw.categoryLabel.trim()
      ? { categoryLabel: parsedRaw.categoryLabel.trim().slice(0, 120) }
      : {}),
    ...(typeof parsedRaw.formattedAddress === "string" && parsedRaw.formattedAddress.trim()
      ? { formattedAddress: parsedRaw.formattedAddress.trim().slice(0, 300) }
      : {}),
    ...(typeof parsedRaw.shortAddress === "string" && parsedRaw.shortAddress.trim()
      ? { shortAddress: parsedRaw.shortAddress.trim().slice(0, 240) }
      : {}),
    ...(translatedReviews ? { reviews: translatedReviews } : {}),
    ...(typeof parsedRaw.heroHeadline === "string"
      ? { heroHeadline: parsedRaw.heroHeadline.slice(0, 160) }
      : {}),
    ...(typeof parsedRaw.heroSubheadline === "string"
      ? { heroSubheadline: parsedRaw.heroSubheadline.slice(0, 400) }
      : {}),
    ...(typeof parsedRaw.heroPrimaryCtaLabel === "string"
      ? { heroPrimaryCtaLabel: parsedRaw.heroPrimaryCtaLabel.slice(0, 64) }
      : {}),
    ...(typeof parsedRaw.aboutHeading === "string"
      ? { aboutHeading: parsedRaw.aboutHeading.slice(0, 160) }
      : {}),
    ...(typeof parsedRaw.aboutBody === "string"
      ? { aboutBody: parsedRaw.aboutBody.slice(0, 1000) }
      : {}),
    ...(Array.isArray(parsedRaw.highlights)
      ? {
          highlights: config.highlights.map((orig, idx) => {
            const item = (parsedRaw.highlights as Array<Record<string, unknown>>)[idx];
            return {
              label:
                typeof item?.label === "string" && item.label.trim()
                  ? item.label.trim().slice(0, 120)
                  : orig.label,
              ...(typeof item?.description === "string" && item.description.trim()
                ? { description: item.description.trim().slice(0, 320) }
                : orig.description
                  ? { description: orig.description }
                  : {}),
            };
          }),
        }
      : {}),
    ...(Array.isArray(parsedRaw.services)
      ? {
          services: config.services.map((orig, idx) => {
            const item = (parsedRaw.services as Array<Record<string, unknown>>)[idx];
            return {
              ...(typeof item?.name === "string" && item.name.trim()
                ? { name: item.name.trim().slice(0, 120) }
                : {}),
              ...(typeof item?.description === "string" && item.description.trim()
                ? { description: item.description.trim().slice(0, 320) }
                : orig.description
                  ? { description: orig.description }
                  : {}),
            };
          }),
        }
      : {}),
    ...(parsedRaw.copy && typeof parsedRaw.copy === "object"
      ? { copy: parsedRaw.copy as SiteTranslation["copy"] }
      : {}),
    ...(Array.isArray(parsedRaw.customSections) && config.customSections
      ? {
          customSections: config.customSections.map((orig) => {
            const match = (parsedRaw.customSections as Array<Record<string, unknown>>).find(
              (c) => c?.id === orig.id
            );
            return {
              id: orig.id,
              ...(typeof match?.eyebrow === "string" && match.eyebrow.trim()
                ? { eyebrow: match.eyebrow.trim().slice(0, 80) }
                : orig.eyebrow
                  ? { eyebrow: orig.eyebrow }
                  : {}),
              heading:
                typeof match?.heading === "string" && match.heading.trim()
                  ? match.heading.trim().slice(0, 160)
                  : orig.heading,
              ...(typeof match?.body === "string" && match.body.trim()
                ? { body: match.body.trim().slice(0, 1500) }
                : orig.body
                  ? { body: orig.body }
                  : {}),
              ...(typeof match?.ctaLabel === "string" && match.ctaLabel.trim()
                ? { ctaLabel: match.ctaLabel.trim().slice(0, 64) }
                : orig.ctaLabel
                  ? { ctaLabel: orig.ctaLabel }
                  : {}),
              ...(orig.items
                ? {
                    items: orig.items.map((it, idx) => {
                      const ti = Array.isArray(match?.items)
                        ? (match.items[idx] as Record<string, unknown> | undefined)
                        : undefined;
                      return {
                        title:
                          typeof ti?.title === "string" && ti.title.trim()
                            ? ti.title.trim().slice(0, 160)
                            : it.title,
                        ...(typeof ti?.description === "string" && ti.description.trim()
                          ? { description: ti.description.trim().slice(0, 500) }
                          : it.description
                            ? { description: it.description }
                            : {}),
                      };
                    }),
                  }
                : {}),
            };
          }),
        }
      : {}),
    ...(Array.isArray(parsedRaw.policies) && config.ownerInputs?.policies
      ? {
          policies: config.ownerInputs.policies.map((orig, idx) => {
            const p = (parsedRaw.policies as Array<Record<string, unknown>>)[idx];
            return {
              question:
                typeof p?.question === "string" && p.question.trim()
                  ? p.question.trim().slice(0, 180)
                  : orig.question,
              answer:
                typeof p?.answer === "string" && p.answer.trim()
                  ? p.answer.trim().slice(0, 600)
                  : orig.answer,
            };
          }),
        }
      : {}),
    whatsappMessage:
      typeof parsedRaw.whatsappMessage === "string" &&
      parsedRaw.whatsappMessage.trim()
        ? parsedRaw.whatsappMessage.trim().slice(0, 500)
        : strings.defaults.whatsappDefaultMessage,
  };

  const validated = SiteTranslationSchema.safeParse(candidate);
  if (!validated.success) {
    throw new AiTranslationError(
      "AI translation output failed schema validation.",
      "INVALID_AI_OUTPUT",
      502
    );
  }

  // Log translation event without secrets or message bodies
  console.info(
    `[Pinsite translate] siteId=${siteId ?? "unknown"} userId=${userId ?? "unknown"} targetLocale=${targetLocale} provider=${provider}`
  );

  return { translation: validated.data, provider };
}
