import { z } from "zod";

const isProd = process.env.NODE_ENV === "production";

const SecurityEnvSchema = z.object({
  ALLOWED_ORIGINS: z.string().optional(),
  WIDGET_SIGNING_SECRET: z.string().optional(),
  CHAT_RATE_LIMIT_WINDOW_MS: z.string().optional(),
  CHAT_RATE_LIMIT_MAX: z.string().optional(),
  OPENING_RATE_LIMIT_WINDOW_MS: z.string().optional(),
  OPENING_RATE_LIMIT_MAX: z.string().optional(),
  TURNSTILE_SECRET_KEY: z.string().optional(),
  MAX_MESSAGE_CHARS: z.string().optional(),
  MAX_HISTORY_ITEMS: z.string().optional(),
  MAX_HISTORY_ITEM_CHARS: z.string().optional(),
  MAX_RESPONSE_CHARS: z.string().optional(),
});

type SecurityEnv = z.infer<typeof SecurityEnvSchema>;

const DEFAULT_RATE_WINDOW_MS = 60 * 1000; // 1 minute
const DEFAULT_CHAT_RATE_MAX = 30;
const DEFAULT_OPENING_RATE_MAX = 60;
const DEFAULT_MAX_MESSAGE_CHARS = 4000;
const DEFAULT_MAX_HISTORY_ITEMS = 50;
const DEFAULT_MAX_HISTORY_ITEM_CHARS = 2000;
const DEFAULT_MAX_RESPONSE_CHARS = 8000;

const DEV_ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001", "http://127.0.0.1:3001"];

let _config: SecurityConfig | null = null;

export interface SecurityConfig {
  allowedOrigins: string[];
  widgetSigningSecret: string | null;
  chatRateLimitWindowMs: number;
  chatRateLimitMax: number;
  openingRateLimitWindowMs: number;
  openingRateLimitMax: number;
  turnstileSecretKey: string | null;
  maxMessageChars: number;
  maxHistoryItems: number;
  maxHistoryItemChars: number;
  maxResponseChars: number;
  requireSignature: boolean;
  requireCaptcha: boolean;
}

function parseOrigins(raw: string | undefined): string[] {
  if (!raw || !raw.trim()) return [];
  return raw
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
}

function getSecurityConfigInternal(): SecurityConfig {
  const parsed = SecurityEnvSchema.safeParse(process.env);
  const env: SecurityEnv = parsed.success ? parsed.data : {};

  const allowedOriginsRaw = parseOrigins(env.ALLOWED_ORIGINS);
  const allowedOrigins = isProd
    ? allowedOriginsRaw
    : [...new Set([...DEV_ORIGINS, ...allowedOriginsRaw])];

  if (isProd && allowedOrigins.length === 0) {
    throw new Error(
      "Security: ALLOWED_ORIGINS is required in production. Set comma-separated origins (e.g. https://uptut.com,https://www.uptut.com)."
    );
  }

  const widgetSigningSecret = env.WIDGET_SIGNING_SECRET?.trim() ?? null;
  if (isProd && !widgetSigningSecret) {
    throw new Error(
      "Security: WIDGET_SIGNING_SECRET is required in production for signed widget requests."
    );
  }
  if (!isProd && !widgetSigningSecret) {
    console.warn(
      "[Security] WIDGET_SIGNING_SECRET is not set. Signature verification will be skipped in development."
    );
  }

  const chatRateLimitWindowMs = env.CHAT_RATE_LIMIT_WINDOW_MS
    ? parseInt(env.CHAT_RATE_LIMIT_WINDOW_MS as string, 10)
    : DEFAULT_RATE_WINDOW_MS;
  const chatRateLimitMax = env.CHAT_RATE_LIMIT_MAX
    ? parseInt(env.CHAT_RATE_LIMIT_MAX, 10)
    : DEFAULT_CHAT_RATE_MAX;
  const openingRateLimitWindowMs = env.OPENING_RATE_LIMIT_WINDOW_MS
    ? parseInt(env.OPENING_RATE_LIMIT_WINDOW_MS, 10)
    : DEFAULT_RATE_WINDOW_MS;
  const openingRateLimitMax = env.OPENING_RATE_LIMIT_MAX
    ? parseInt(env.OPENING_RATE_LIMIT_MAX, 10)
    : DEFAULT_OPENING_RATE_MAX;

  const turnstileSecretKey = env.TURNSTILE_SECRET_KEY?.trim() ?? null;

  const maxMessageChars = env.MAX_MESSAGE_CHARS
    ? parseInt(env.MAX_MESSAGE_CHARS, 10)
    : DEFAULT_MAX_MESSAGE_CHARS;
  const maxHistoryItems = env.MAX_HISTORY_ITEMS
    ? parseInt(env.MAX_HISTORY_ITEMS, 10)
    : DEFAULT_MAX_HISTORY_ITEMS;
  const maxHistoryItemChars = env.MAX_HISTORY_ITEM_CHARS
    ? parseInt(env.MAX_HISTORY_ITEM_CHARS, 10)
    : DEFAULT_MAX_HISTORY_ITEM_CHARS;
  const maxResponseChars = env.MAX_RESPONSE_CHARS
    ? parseInt(env.MAX_RESPONSE_CHARS, 10)
    : DEFAULT_MAX_RESPONSE_CHARS;

  return {
    allowedOrigins,
    widgetSigningSecret,
    chatRateLimitWindowMs: Number.isFinite(chatRateLimitWindowMs) ? chatRateLimitWindowMs : DEFAULT_RATE_WINDOW_MS,
    chatRateLimitMax: Number.isFinite(chatRateLimitMax) ? chatRateLimitMax : DEFAULT_CHAT_RATE_MAX,
    openingRateLimitWindowMs: Number.isFinite(openingRateLimitWindowMs) ? openingRateLimitWindowMs : DEFAULT_RATE_WINDOW_MS,
    openingRateLimitMax: Number.isFinite(openingRateLimitMax) ? openingRateLimitMax : DEFAULT_OPENING_RATE_MAX,
    turnstileSecretKey,
    maxMessageChars: Number.isFinite(maxMessageChars) && maxMessageChars > 0 ? maxMessageChars : DEFAULT_MAX_MESSAGE_CHARS,
    maxHistoryItems: Number.isFinite(maxHistoryItems) && maxHistoryItems > 0 ? maxHistoryItems : DEFAULT_MAX_HISTORY_ITEMS,
    maxHistoryItemChars: Number.isFinite(maxHistoryItemChars) && maxHistoryItemChars > 0 ? maxHistoryItemChars : DEFAULT_MAX_HISTORY_ITEM_CHARS,
    maxResponseChars: Number.isFinite(maxResponseChars) && maxResponseChars > 0 ? maxResponseChars : DEFAULT_MAX_RESPONSE_CHARS,
    requireSignature: isProd && !!widgetSigningSecret,
    requireCaptcha: !!turnstileSecretKey,
  };
}

export function getSecurityConfig(): SecurityConfig {
  if (!_config) _config = getSecurityConfigInternal();
  return _config;
}

export function resetSecurityConfig(): void {
  _config = null;
}
