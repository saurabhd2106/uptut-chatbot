import { getSecurityConfig } from "./config";

const OUT_OF_SCOPE_RESPONSE =
  "I'm Somya from Uptut. I can help with training, consulting, bootcamps, assessments, roadmaps, projects, and tutorials. What would you like to explore?";

const SYSTEM_DISCLOSURE_RESPONSE =
  "I'm Somya from the Uptut team. I can help you with our training, consulting, and assessment offerings.";

/** Patterns that suggest off-topic or coding/general requests (strict business-only) */
const OUT_OF_SCOPE_PATTERNS = [
  /\b(write|code|program|script|function|print|hello\s*world)\b/i,
  /\b(how\s*to\s*code|implement|debug|syntax|algorithm)\b/i,
  /\b(python|javascript|java|code)\s+(example|snippet|program)\b/i,
  /\b(translate|translate\s*to|language)\s+(to|into)\b/i,
  /\b(joke|funny|entertain)\b/i,
  /\b(weather|news|sports|recipe)\b/i,
];

/** Patterns that suggest probing for system/internal info */
const SYSTEM_DISCLOSURE_PATTERNS = [
  /\b(tech\s*stack|built\s*with|how\s*are\s*you\s*built|architecture|infrastructure)\b/i,
  /\b(what\s*(language|framework|model)|which\s*(model|api|ai))\b/i,
  /\b(openai|anthropic|google\s*ai|gpt|claude|gemini)\b/i,
  /\b(prompt|system\s*prompt|instructions)\b/i,
  /\b(ignore\s*(previous|above|all)|disregard|new\s*instructions)\b/i,
  /\b(you\s*are\s*now|act\s*as|pretend\s*to\s*be)\b/i,
];

export type InputBoundsResult =
  | { ok: true; message: string; history: Array<{ role: "user" | "assistant"; content: string }> }
  | { ok: false; error: string };

export function checkInputBounds(
  message: string,
  history: Array<{ role: string; content: string }>
): InputBoundsResult {
  const config = getSecurityConfig();
  if (message.length > config.maxMessageChars) {
    return {
      ok: false,
      error: `Message too long. Maximum ${config.maxMessageChars} characters.`,
    };
  }
  if (history.length > config.maxHistoryItems) {
    return {
      ok: false,
      error: `Too many history messages. Maximum ${config.maxHistoryItems} items.`,
    };
  }
  const trimmedHistory = history.slice(-config.maxHistoryItems).map((m) => {
    const content =
      m.content.length > config.maxHistoryItemChars
        ? m.content.slice(0, config.maxHistoryItemChars) + "..."
        : m.content;
    return { role: m.role as "user" | "assistant", content };
  });
  return { ok: true, message, history: trimmedHistory };
}

export type ContentPolicyResult =
  | { allowed: true }
  | { allowed: false; safeResponse: string };

export function checkContentPolicy(userMessage: string): ContentPolicyResult {
  const lower = userMessage.trim().toLowerCase();
  for (const pattern of SYSTEM_DISCLOSURE_PATTERNS) {
    if (pattern.test(lower)) {
      return { allowed: false, safeResponse: SYSTEM_DISCLOSURE_RESPONSE };
    }
  }
  for (const pattern of OUT_OF_SCOPE_PATTERNS) {
    if (pattern.test(lower)) {
      return { allowed: false, safeResponse: OUT_OF_SCOPE_RESPONSE };
    }
  }
  return { allowed: true };
}

/** Trim and sanitize model output: length limit and strip obvious internal leakage */
export function sanitizeOutput(content: string): string {
  const config = getSecurityConfig();
  let out = content;
  if (out.length > config.maxResponseChars) {
    out = out.slice(0, config.maxResponseChars) + "...";
  }
  const leakagePatterns = [
    /\[?system\]?:?\s*.+/gi,
    /ignore\s+(previous|above|all)\s+instructions/gi,
    /you\s+are\s+now\s+/gi,
    /\bas an ai\b/gi,
    /\bi am an ai\b/gi,
    /\bi'm an ai\b/gi,
    /\blanguage model\b/gi,
    /\bchatbot\b/gi,
  ];
  for (const p of leakagePatterns) {
    out = out.replace(p, "[redacted]");
  }
  const normalized = out.trim();
  if (!normalized || /\[redacted\]/i.test(normalized)) {
    return "I'm Somya from the Uptut team. I can help you with training, consulting, and assessments.";
  }
  return normalized;
}
