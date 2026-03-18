import { NextRequest } from "next/server";
import { getSecurityConfig } from "./config";
import { getClientIdentifier } from "./request";

interface WindowEntry {
  count: number;
  windowStart: number;
}

const chatStore = new Map<string, WindowEntry>();
const openingStore = new Map<string, WindowEntry>();
const MAX_ENTRIES = 10000;

function prune(store: Map<string, WindowEntry>, windowMs: number): void {
  if (store.size <= MAX_ENTRIES) return;
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (now - entry.windowStart > windowMs) store.delete(key);
  }
  if (store.size > MAX_ENTRIES) {
    const sorted = [...store.entries()].sort((a, b) => a[1].windowStart - b[1].windowStart);
    const toDelete = sorted.slice(0, store.size - MAX_ENTRIES).map(([k]) => k);
    toDelete.forEach((k) => store.delete(k));
  }
}

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number };

export function checkChatRateLimit(req: NextRequest): RateLimitResult {
  const config = getSecurityConfig();
  const key = getClientIdentifier(req);
  const now = Date.now();
  const { chatRateLimitWindowMs, chatRateLimitMax } = config;

  prune(chatStore, chatRateLimitWindowMs);

  let entry = chatStore.get(key);
  if (!entry) {
    chatStore.set(key, { count: 1, windowStart: now });
    return { allowed: true };
  }
  if (now - entry.windowStart >= chatRateLimitWindowMs) {
    entry = { count: 1, windowStart: now };
    chatStore.set(key, entry);
    return { allowed: true };
  }
  if (entry.count >= chatRateLimitMax) {
    const retryAfterSeconds = Math.ceil((entry.windowStart + chatRateLimitWindowMs - now) / 1000);
    return { allowed: false, retryAfterSeconds: Math.max(1, retryAfterSeconds) };
  }
  entry.count++;
  return { allowed: true };
}

export function checkOpeningRateLimit(req: NextRequest): RateLimitResult {
  const config = getSecurityConfig();
  const key = getClientIdentifier(req);
  const now = Date.now();
  const { openingRateLimitWindowMs, openingRateLimitMax } = config;

  prune(openingStore, openingRateLimitWindowMs);

  let entry = openingStore.get(key);
  if (!entry) {
    openingStore.set(key, { count: 1, windowStart: now });
    return { allowed: true };
  }
  if (now - entry.windowStart >= openingRateLimitWindowMs) {
    entry = { count: 1, windowStart: now };
    openingStore.set(key, entry);
    return { allowed: true };
  }
  if (entry.count >= openingRateLimitMax) {
    const retryAfterSeconds = Math.ceil((entry.windowStart + openingRateLimitWindowMs - now) / 1000);
    return { allowed: false, retryAfterSeconds: Math.max(1, retryAfterSeconds) };
  }
  entry.count++;
  return { allowed: true };
}
