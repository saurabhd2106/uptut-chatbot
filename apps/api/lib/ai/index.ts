import type { AIProvider } from "./types";
import { createGoogleProvider } from "./google";
import { createOpenAIProvider } from "./openai";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

export type ProviderKind = "google" | "openai" | "anthropic";

/**
 * Loads .env.local from apps/api and repo root (first found wins per key).
 * dotenv.config does NOT override existing process.env values, so the first
 * file to set a key wins — we load app-level first, then repo root as fallback.
 */
let _envLoaded = false;
function loadEnv() {
  if (_envLoaded) return;
  _envLoaded = true;
  const candidates = [
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(process.cwd(), ".env"),
    path.resolve(process.cwd(), "..", "..", ".env.local"),
    path.resolve(process.cwd(), "..", "..", ".env"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      dotenv.config({ path: p });
    }
  }
}

export function getAIProvider(): AIProvider {
  loadEnv();

  const raw = process.env.AI_PROVIDER?.trim().toLowerCase();
  const kind: ProviderKind =
    (raw === "openai" || raw === "google" || raw === "anthropic")
      ? raw
      : process.env.OPENAI_API_KEY?.trim() ? "openai" : "google";

  if (kind === "openai") {
    const key = process.env.OPENAI_API_KEY?.trim();
    if (!key) throw new Error("OPENAI_API_KEY is required when AI_PROVIDER=openai");
    return createOpenAIProvider(key);
  }
  if (kind === "google") {
    const key = process.env.GOOGLE_AI_API_KEY?.trim();
    if (!key) throw new Error("GOOGLE_AI_API_KEY is required when AI_PROVIDER=google");
    return createGoogleProvider(key);
  }
  if (kind === "anthropic") {
    throw new Error("Anthropic provider not implemented yet. Use AI_PROVIDER=google or openai.");
  }
  throw new Error(`Unknown AI_PROVIDER "${kind}". Use openai or google.`);
}

export { createGoogleProvider } from "./google";
export { createOpenAIProvider } from "./openai";
export type { AIProvider, ChatMessage, ChatResponse, ToolCall, ToolDefinition } from "./types";
export { LEAD_EXTRACTION_TOOL, QUALIFY_LEAD_TOOL } from "./lead-tools";
