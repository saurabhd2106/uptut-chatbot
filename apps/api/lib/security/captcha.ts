import { getSecurityConfig } from "./config";
import { getClientIdentifier } from "./request";
import type { NextRequest } from "next/server";

const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type CaptchaResult =
  | { ok: true }
  | { ok: false; error: string };

export async function verifyTurnstile(req: NextRequest, tokenFromBodyOrHeader: string | null): Promise<CaptchaResult> {
  const config = getSecurityConfig();
  if (!config.turnstileSecretKey) {
    return { ok: true };
  }
  const token = tokenFromBodyOrHeader ?? req.headers.get("x-turnstile-token")?.trim() ?? null;
  if (!token) {
    return { ok: false, error: "CAPTCHA required" };
  }
  const clientId = getClientIdentifier(req);
  const ip = clientId.split("|")[0] !== "unknown" ? clientId.split("|")[0] : undefined;
  const body = new URLSearchParams({
    secret: config.turnstileSecretKey,
    response: token,
    ...(ip ? { remoteip: ip } : {}),
  });
  try {
    const res = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (data.success) return { ok: true };
    const codes = data["error-codes"] ?? [];
    const message = codes.includes("timeout-or-duplicate")
      ? "CAPTCHA expired or already used"
      : codes.length ? codes.join(", ") : "CAPTCHA verification failed";
    return { ok: false, error: message };
  } catch (e) {
    return { ok: false, error: "CAPTCHA verification unavailable" };
  }
}
