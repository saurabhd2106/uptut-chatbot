import { NextRequest } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { getSecurityConfig } from "./config";

const TOKEN_VALIDITY_MS = 5 * 60 * 1000; // 5 minutes
const CLOCK_SKEW_MS = 60 * 1000; // 1 minute

export type VerifyResult =
  | { ok: true; origin: string }
  | { ok: false; status: 401 | 403 | 503; error: string };

function getRequestOrigin(req: NextRequest): string | null {
  const origin = req.headers.get("origin")?.trim();
  if (origin) return origin;
  const referer = req.headers.get("referer")?.trim();
  if (!referer) return null;
  try {
    const u = new URL(referer);
    return u.origin;
  } catch {
    return null;
  }
}

function normalizeOrigin(origin: string): string {
  try {
    return new URL(origin).origin;
  } catch {
    return origin;
  }
}

export function verifyOrigin(req: NextRequest): VerifyResult {
  const config = getSecurityConfig();
  const requestOrigin = getRequestOrigin(req);
  if (!requestOrigin) {
    return { ok: false, status: 403, error: "Missing Origin or Referer" };
  }
  const normalized = normalizeOrigin(requestOrigin);
  const allowed = config.allowedOrigins.map((o) => normalizeOrigin(o));
  const allowedSet = new Set(allowed);
  if (!allowedSet.has(normalized)) {
    return { ok: false, status: 403, error: "Origin not allowed" };
  }
  return { ok: true, origin: requestOrigin };
}

function signPayload(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload, "utf8").digest("hex");
}

export function createWidgetToken(origin: string): { token: string; expiresInMs: number } {
  const config = getSecurityConfig();
  const secret = config.widgetSigningSecret;
  if (!secret) {
    throw new Error("WIDGET_SIGNING_SECRET is not set");
  }
  const timestamp = Date.now().toString(36);
  const nonce = Math.random().toString(36).slice(2, 14);
  const payload = `${origin}|${timestamp}|${nonce}`;
  const signature = signPayload(payload, secret);
  const token = `${timestamp}.${nonce}.${signature}`;
  return { token, expiresInMs: TOKEN_VALIDITY_MS };
}

function parseTimestamp36(ts: string): number | null {
  const n = parseInt(ts, 36);
  return Number.isFinite(n) ? n : null;
}

export function verifyWidgetToken(req: NextRequest, tokenHeader: string | null): VerifyResult {
  const config = getSecurityConfig();
  if (!config.requireSignature) {
    const originResult = verifyOrigin(req);
    return originResult;
  }
  const requestOrigin = getRequestOrigin(req);
  if (!requestOrigin) {
    return { ok: false, status: 403, error: "Missing Origin or Referer" };
  }
  const originResult = verifyOrigin(req);
  if (!originResult.ok) return originResult;

  if (!tokenHeader?.trim()) {
    return { ok: false, status: 401, error: "Missing widget token" };
  }
  const secret = config.widgetSigningSecret;
  if (!secret) {
    return { ok: false, status: 503, error: "Widget signing not configured" };
  }

  const parts = tokenHeader.trim().split(".");
  if (parts.length !== 3) {
    return { ok: false, status: 401, error: "Invalid token format" };
  }
  const [timestamp36, nonce, signature] = parts;
  const timestampMs = parseTimestamp36(timestamp36);
  if (timestampMs == null) {
    return { ok: false, status: 401, error: "Invalid token" };
  }
  const now = Date.now();
  if (timestampMs < now - TOKEN_VALIDITY_MS - CLOCK_SKEW_MS || timestampMs > now + CLOCK_SKEW_MS) {
    return { ok: false, status: 401, error: "Token expired or invalid" };
  }
  const payload = `${requestOrigin}|${timestamp36}|${nonce}`;
  const expectedSig = signPayload(payload, secret);
  const sigBuf = Buffer.from(signature, "hex");
  const expectedBuf = Buffer.from(expectedSig, "hex");
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return { ok: false, status: 401, error: "Invalid token" };
  }
  return { ok: true, origin: requestOrigin };
}

export function getClientIdentifier(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for")?.trim();
  const ip = forwarded ? forwarded.split(",")[0]?.trim() : null;
  const origin = getRequestOrigin(req) ?? "";
  const sessionId = (req.headers.get("x-uptut-session-id") ?? "").slice(0, 64);
  return [ip ?? "unknown", origin, sessionId].filter(Boolean).join("|");
}
