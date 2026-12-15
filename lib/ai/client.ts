import OpenAI from "openai";
import { getEnvStatus } from "../env.ts";

export interface AiClientHandle {
  client: OpenAI;
  model: string;
  provider: "openai" | "gemini";
}

export function createAiClient(): AiClientHandle | null {
  const status = getEnvStatus();

  if (status.openAiConfigured) {
    return {
      client: new OpenAI({
        apiKey: process.env.OPENAI_API_KEY!.trim(),
        maxRetries: 4,
        timeout: 45_000,
      }),
      model: status.aiModel,
      provider: "openai",
    };
  }

  if (status.geminiConfigured) {
    return {
      client: new OpenAI({
        apiKey: process.env.GEMINI_API_KEY!.trim(),
        baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
        maxRetries: 4,
        timeout: 45_000,
      }),
      model: status.aiModel,
      provider: "gemini",
    };
  }

  return null;
}

export function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

export function formatAiRequestError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (/\b(503|502|504|429)\b/.test(raw) || /overloaded|unavailable/i.test(raw)) {
    return `AI service is temporarily busy (${raw}). Please click Retry in a moment.`;
  }
  return `AI provider request failed: ${raw}`;
}
