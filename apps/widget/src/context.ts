import type { PageCategory, SessionContext } from "./types";

const STORAGE_KEY_SESSION = "uptut_chat_session_id";
const STORAGE_KEY_FIRST_SEEN = "uptut_chat_first_seen";

function getOrCreateSessionId(): string {
  try {
    let id = localStorage.getItem(STORAGE_KEY_SESSION);
    if (!id) {
      id = "sess_" + Math.random().toString(36).slice(2, 14) + Date.now().toString(36);
      localStorage.setItem(STORAGE_KEY_SESSION, id);
    }
    return id;
  } catch {
    return "sess_" + Math.random().toString(36).slice(2, 14) + Date.now().toString(36);
  }
}

function getFirstSeenAt(): string | undefined {
  try {
    let at = localStorage.getItem(STORAGE_KEY_FIRST_SEEN);
    if (!at) {
      at = new Date().toISOString();
      localStorage.setItem(STORAGE_KEY_FIRST_SEEN, at);
    }
    return at;
  } catch {
    return new Date().toISOString();
  }
}

function getUtmParams(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const out: Record<string, string> = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach((key) => {
    const v = params.get(key);
    if (v) out[key] = v;
  });
  return out;
}

/** Default path patterns -> category (first match wins) */
const DEFAULT_PATH_CATEGORY_MAP: Array<{ pattern: RegExp; category: PageCategory }> = [
  { pattern: /\/training\b/i, category: "training" },
  { pattern: /\/consulting\b/i, category: "consulting" },
  { pattern: /\/blog\b|\/article\b|\/articles\b/i, category: "article" },
  { pattern: /\/bootcamp\b/i, category: "bootcamp" },
  { pattern: /\/assessment\b/i, category: "assessment" },
  { pattern: /\/roadmap\b/i, category: "roadmap" },
  { pattern: /\/project\b|\/projects\b/i, category: "project" },
  { pattern: /\/tutorial\b|\/tutorials\b/i, category: "tutorial" },
];

function inferPathCategory(pathname: string, customMap?: Record<string, PageCategory>): PageCategory {
  if (customMap) {
    const path = pathname.toLowerCase();
    for (const [pattern, category] of Object.entries(customMap)) {
      if (path.includes(pattern.toLowerCase())) return category;
    }
  }
  for (const { pattern, category } of DEFAULT_PATH_CATEGORY_MAP) {
    if (pattern.test(pathname)) return category;
  }
  return "unknown";
}

export function collectContext(pathCategoryMap?: Record<string, PageCategory>): SessionContext {
  const sessionId = getOrCreateSessionId();
  const firstSeenAt = getFirstSeenAt();
  const pathname = typeof window !== "undefined" ? window.location.pathname : "";
  const utm = getUtmParams();

  return {
    sessionId,
    url: typeof window !== "undefined" ? window.location.href : "",
    title: typeof document !== "undefined" ? document.title : undefined,
    referrer: typeof document !== "undefined" ? document.referrer || undefined : undefined,
    utmSource: utm.utm_source,
    utmMedium: utm.utm_medium,
    utmCampaign: utm.utm_campaign,
    utmTerm: utm.utm_term,
    utmContent: utm.utm_content,
    pathCategory: inferPathCategory(pathname, pathCategoryMap),
    landingPath: pathname || undefined,
    firstSeenAt,
  };
}
