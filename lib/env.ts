export interface EnvStatus {
  googlePlacesConfigured: boolean;
  googleMapsEmbedConfigured: boolean;
  resendConfigured: boolean;
  enquiryFromConfigured: boolean;
  enquiryEmailReady: boolean;
  openAiConfigured: boolean;
  geminiConfigured: boolean;
  aiProvider: "openai" | "gemini" | "none";
  aiModel: string;
  appUrl: string;
}

let loggedOnce = false;

export function getEnvStatus(): EnvStatus {
  const googlePlacesConfigured = Boolean(
    process.env.GOOGLE_PLACES_API_KEY?.trim()
  );
  const googleMapsEmbedConfigured = Boolean(
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY?.trim()
  );
  const resendConfigured = Boolean(process.env.RESEND_API_KEY?.trim());
  const enquiryFromConfigured = Boolean(process.env.ENQUIRY_FROM_EMAIL?.trim());
  const enquiryEmailReady = resendConfigured && enquiryFromConfigured;
  const openAiConfigured = Boolean(process.env.OPENAI_API_KEY?.trim());
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());

  const aiProvider: EnvStatus["aiProvider"] = openAiConfigured
    ? "openai"
    : geminiConfigured
      ? "gemini"
      : "none";

  const aiModel =
    aiProvider === "openai"
      ? process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini"
      : process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";

  if (!loggedOnce && typeof window === "undefined") {
    loggedOnce = true;
    console.info(
      `[Pinsite env] GOOGLE_PLACES_API_KEY=${googlePlacesConfigured ? "loaded" : "missing"} | NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY=${googleMapsEmbedConfigured ? "loaded" : "missing"} | RESEND_API_KEY=${resendConfigured ? "loaded" : "missing"} | ENQUIRY_FROM_EMAIL=${enquiryFromConfigured ? "loaded" : "missing"} | OPENAI_API_KEY=${openAiConfigured ? "loaded" : "missing"} | GEMINI_API_KEY=${geminiConfigured ? "loaded" : "missing"} | AI_PROVIDER=${aiProvider} (${aiModel}) | NEXT_PUBLIC_APP_URL=${appUrl}`
    );
    if (!googleMapsEmbedConfigured) {
      console.warn(
        "[Pinsite env] NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY is missing — published sites will render the Google Maps fallback card instead of interactive map embeds."
      );
    }
    if (!enquiryEmailReady) {
      console.warn(
        "[Pinsite env] RESEND_API_KEY or ENQUIRY_FROM_EMAIL is missing — visitor enquiries will be saved to the database without email delivery."
      );
    }
  }

  return {
    googlePlacesConfigured,
    googleMapsEmbedConfigured,
    resendConfigured,
    enquiryFromConfigured,
    enquiryEmailReady,
    openAiConfigured,
    geminiConfigured,
    aiProvider,
    aiModel,
    appUrl,
  };
}
