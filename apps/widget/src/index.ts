import type { UptutChatOptions } from "./types";
import { collectContext } from "./context";
import {
  injectStyles,
  createLauncher,
  createPanel,
  appendMessage,
  showTyping,
  appendBookingCta,
} from "./ui";

const DEFAULT_API_BASE = "";
const TOKEN_REFRESH_MS = 4 * 60 * 1000; // refresh before 5-min expiry

export function init(options: UptutChatOptions = {}) {
  const apiBase = (options.apiBase ?? DEFAULT_API_BASE).replace(/\/$/, "");
  const theme = options.theme ?? "light";
  const position = options.position ?? "bottom-right";
  const primaryColor = options.primaryColor;
  const parsedAutoOpenDelay =
    typeof options.autoOpenDelayMs === "string" ? Number(options.autoOpenDelayMs) : options.autoOpenDelayMs;
  const autoOpenDelayMs =
    typeof parsedAutoOpenDelay === "number" && Number.isFinite(parsedAutoOpenDelay)
      ? Math.max(0, Math.floor(parsedAutoOpenDelay))
      : null;

  injectStyles(theme, primaryColor);

  let panelRoot: HTMLDivElement;
  let messagesEl: HTMLDivElement;
  let inputEl: HTMLTextAreaElement;
  let isOpen = false;
  let hasOpened = false;
  let autoOpenTimer: number | null = null;
  let widgetToken: string | null = null;
  let tokenFetchedAt = 0;
  const conversationHistory: Array<{ role: "user" | "assistant"; content: string }> = [];

  function getContext() {
    return collectContext(options.pathCategoryMap);
  }

  async function getAuthHeaders(): Promise<Record<string, string>> {
    const now = Date.now();
    if (!widgetToken || now - tokenFetchedAt > TOKEN_REFRESH_MS) {
      try {
        const r = await fetch(`${apiBase}/api/widget-token`, { method: "GET", credentials: "same-origin" });
        if (r.ok) {
          const d = (await r.json()) as { token?: string };
          if (d.token) {
            widgetToken = d.token;
            tokenFetchedAt = now;
          }
        }
      } catch {
        // leave widgetToken as-is or null
      }
    }
    const ctx = getContext();
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (widgetToken) headers["X-Uptut-Widget-Token"] = widgetToken;
    if (ctx.sessionId) headers["X-Uptut-Session-Id"] = ctx.sessionId;
    return headers;
  }

  async function sendMessage(text: string) {
    if (!messagesEl) return;
    appendMessage(messagesEl, "user", text);
    options.onMessage?.("user", text);
    conversationHistory.push({ role: "user", content: text });

    showTyping(messagesEl, true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${apiBase}/api/chat`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          message: text,
          context: getContext(),
          history: conversationHistory.slice(0, -1),
        }),
      });
      if (res.status === 401) {
        widgetToken = null;
      }
      if (!res.ok) {
        await res.text();
        throw new Error("REQUEST_FAILED");
      }
      const data = (await res.json()) as {
        reply?: string;
        lead?: Record<string, unknown>;
        qualified?: boolean;
        bookingUrl?: string;
        error?: string;
      };
      if (data.error) throw new Error(data.error);
      showTyping(messagesEl, false);
      if (data.reply) {
        appendMessage(messagesEl, "assistant", data.reply);
        conversationHistory.push({ role: "assistant", content: data.reply });
        options.onMessage?.("assistant", data.reply);
      }
      if (data.bookingUrl) {
        appendBookingCta(messagesEl, data.bookingUrl);
      }
      if (data.qualified && data.lead && options.onQualifiedLead) {
        options.onQualifiedLead(data.lead);
      }
    } catch {
      showTyping(messagesEl, false);
      appendMessage(messagesEl, "assistant", "Sorry, I couldn't get a response. Please try again.");
    }
  }

  const panel = createPanel("Somya", sendMessage, position, () => {
    isOpen = false;
    panelRoot.classList.add("hidden");
  });
  panelRoot = panel.root;
  messagesEl = panel.messagesEl;
  inputEl = panel.inputEl;

  async function ensureOpeningMessage() {
    if (conversationHistory.length > 0) return;
    try {
      const headers = await getAuthHeaders();
      const ctx = getContext();
      const q = new URLSearchParams({
        pathCategory: (ctx as { pathCategory?: string }).pathCategory ?? "unknown",
        sessionId: (ctx as { sessionId?: string }).sessionId ?? "",
      });
      const res = await fetch(`${apiBase}/api/chat/opening?${q}`, { method: "GET", headers });
      if (res.status === 401) widgetToken = null;
      if (res.ok) {
        const data = (await res.json()) as { message?: string };
        if (data.message) {
          appendMessage(messagesEl, "assistant", data.message);
          conversationHistory.push({ role: "assistant", content: data.message });
        }
      }
    } catch {
      // ignore
    }
  }

  const launcher = createLauncher(() => {
    if (isOpen) {
      isOpen = false;
      panelRoot.classList.add("hidden");
      return;
    }
    isOpen = true;
    hasOpened = true;
    if (autoOpenTimer !== null) {
      window.clearTimeout(autoOpenTimer);
      autoOpenTimer = null;
    }
    panelRoot.classList.remove("hidden");
    ensureOpeningMessage();
    options.onOpen?.();
  }, position);

  document.body.appendChild(panelRoot);
  document.body.appendChild(launcher);

  if (autoOpenDelayMs !== null && autoOpenDelayMs > 0) {
    autoOpenTimer = window.setTimeout(() => {
      autoOpenTimer = null;
      if (isOpen || hasOpened) return;
      isOpen = true;
      hasOpened = true;
      panelRoot.classList.remove("hidden");
      ensureOpeningMessage();
      options.onOpen?.();
    }, autoOpenDelayMs);
  }

  return {
    open: () => {
      hasOpened = true;
      if (autoOpenTimer !== null) {
        window.clearTimeout(autoOpenTimer);
        autoOpenTimer = null;
      }
      isOpen = true;
      panelRoot.classList.remove("hidden");
      ensureOpeningMessage();
      options.onOpen?.();
    },
    close: () => {
      isOpen = false;
      panelRoot.classList.add("hidden");
    },
    getContext,
  };
}

declare global {
  interface Window {
    UptutChat?: { init: typeof init };
  }
}

if (typeof window !== "undefined") {
  window.UptutChat = { init };
}
