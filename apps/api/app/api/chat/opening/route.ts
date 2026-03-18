import { NextRequest, NextResponse } from "next/server";
import { verifyWidgetToken } from "@/lib/security/request";
import { checkOpeningRateLimit } from "@/lib/security/rate-limit";
import { getOpeningMessage, getPromptVariant } from "@/lib/prompts";
import type { PageCategory } from "@uptut/shared";

export async function GET(req: NextRequest) {
  const token = req.headers.get("x-uptut-widget-token") ?? null;
  const auth = verifyWidgetToken(req, token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const rateLimit = checkOpeningRateLimit(req);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    );
  }
  const pathCategory = (req.nextUrl.searchParams.get("pathCategory") ?? "unknown") as PageCategory;
  const sessionId = req.nextUrl.searchParams.get("sessionId") ?? undefined;
  const variant = getPromptVariant(sessionId);
  const message = getOpeningMessage({ pathCategory, sessionId, variant });
  return NextResponse.json({ message, variant });
}
