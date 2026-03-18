import { NextRequest, NextResponse } from "next/server";
import { verifyOrigin, createWidgetToken } from "@/lib/security/request";

/**
 * GET /api/widget-token
 * Returns a short-lived signed token for the request origin.
 * Call with Origin or Referer header set; token must be sent in X-Uptut-Widget-Token on /api/chat.
 */
export async function GET(req: NextRequest) {
  const result = verifyOrigin(req);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  try {
    const { token, expiresInMs } = createWidgetToken(result.origin);
    return NextResponse.json({ token, expiresInMs });
  } catch (e) {
    return NextResponse.json(
      { error: "Token generation unavailable" },
      { status: 503 }
    );
  }
}
