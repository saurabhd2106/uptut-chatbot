/**
 * In-chat meeting booking for high-intent leads.
 * Configure CALENDLY_URL or BOOKING_URL (generic) in env.
 * When a lead is qualified, we return a booking link they can use in-chat.
 */

const CALENDLY_URL = process.env.CALENDLY_URL;
const BOOKING_URL = process.env.BOOKING_URL;

export function getBookingLink(params?: { email?: string; name?: string }): string | null {
  const base = CALENDLY_URL ?? BOOKING_URL;
  if (!base) return null;
  try {
    const url = new URL(base);
    if (url.protocol !== "https:") return null;
    if (params?.email) url.searchParams.set("email", params.email);
    if (params?.name) url.searchParams.set("name", params.name);
    return url.toString();
  } catch {
    return null;
  }
}

export function isBookingEnabled(): boolean {
  return Boolean(CALENDLY_URL ?? BOOKING_URL);
}
