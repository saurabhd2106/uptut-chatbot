import { NextRequest, NextResponse } from "next/server";
import { verifyWidgetToken } from "@/lib/security/request";
import { getBookingLink } from "@/lib/booking";

/**
 * GET /api/booking?email=...&name=...
 * Returns a booking URL for high-intent leads (e.g. Calendly with prefill).
 */
export async function GET(req: NextRequest) {
  const token = req.headers.get("x-uptut-widget-token") ?? null;
  const auth = verifyWidgetToken(req, token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const email = req.nextUrl.searchParams.get("email") ?? undefined;
  const name = req.nextUrl.searchParams.get("name") ?? undefined;
  const link = getBookingLink({ email, name });
  if (!link) {
    return NextResponse.json({ bookingUrl: null, enabled: false });
  }
  return NextResponse.json({ bookingUrl: link, enabled: true });
}
