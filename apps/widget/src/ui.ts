const CSS = `
.uptut-chat-launcher {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 60px;
  height: 60px;
  border-radius: 999px;
  border: none;
  cursor: pointer;
  box-shadow: 0 14px 30px rgba(17, 17, 17, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2147483646;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.uptut-chat-launcher:hover {
  transform: translateY(-2px);
  box-shadow: 0 18px 34px rgba(17, 17, 17, 0.28);
}
.uptut-chat-launcher svg { width: 30px; height: 30px; }
.uptut-chat-panel {
  position: fixed;
  bottom: 96px;
  right: 24px;
  width: 390px;
  max-width: calc(100vw - 36px);
  height: 560px;
  max-height: calc(100vh - 120px);
  border-radius: 12px;
  border: 1px solid #ececec;
  box-shadow: 0 22px 52px rgba(17, 17, 17, 0.2);
  display: flex;
  flex-direction: column;
  z-index: 2147483645;
  overflow: hidden;
  font-family: Inter, system-ui, -apple-system, sans-serif;
}
.uptut-chat-panel.hidden { display: none !important; }
.uptut-chat-header {
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}
.uptut-chat-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}
.uptut-chat-avatar {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
}
.uptut-chat-header-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}
.uptut-chat-header-title {
  font-size: 15px;
  font-weight: 700;
}
.uptut-chat-header-subtitle {
  font-size: 12px;
  opacity: 0.9;
}
.uptut-chat-status-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #22c55e;
  margin-right: 5px;
}
.uptut-chat-close {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
}
.uptut-chat-close:hover {
  background: rgba(255, 255, 255, 0.14);
}
.uptut-chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.uptut-chat-msg { max-width: 85%; }
.uptut-chat-msg.user { align-self: flex-end; }
.uptut-chat-msg.assistant { align-self: flex-start; }
.uptut-chat-msg-bubble {
  padding: 10px 14px;
  border-radius: 14px;
  font-size: 14px;
  line-height: 1.45;
  word-break: break-word;
}
.uptut-chat-msg.user .uptut-chat-msg-bubble { border-bottom-right-radius: 4px; }
.uptut-chat-msg.assistant .uptut-chat-msg-bubble { border-bottom-left-radius: 4px; }
.uptut-chat-input-row {
  padding: 12px 12px 14px;
  flex-shrink: 0;
  display: flex;
  gap: 8px;
  align-items: flex-end;
  border-top: 1px solid #efefef;
}
.uptut-chat-input-row textarea {
  flex: 1;
  min-height: 44px;
  max-height: 124px;
  padding: 11px 14px;
  border-radius: 12px;
  border: 1px solid #e2e2e2;
  font-size: 14px;
  line-height: 1.35;
  font-family: inherit;
  resize: none;
}
.uptut-chat-input-row textarea:focus { outline: none; }
.uptut-chat-send {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.uptut-chat-send svg { width: 20px; height: 20px; }
.uptut-chat-typing {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #636363;
  margin-top: 2px;
}
.uptut-chat-typing-dots {
  display: inline-flex;
  gap: 4px;
}
.uptut-chat-typing-dots span {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #9ca3af;
  animation: uptut-dot-bounce 1.1s infinite ease-in-out;
}
.uptut-chat-typing-dots span:nth-child(2) { animation-delay: 0.12s; }
.uptut-chat-typing-dots span:nth-child(3) { animation-delay: 0.24s; }
.uptut-chat-booking-link {
  color: inherit;
  font-weight: 600;
  text-decoration: none;
}
.uptut-chat-booking-link:hover {
  text-decoration: underline;
}
@keyframes uptut-dot-bounce {
  0%, 80%, 100% { transform: translateY(0); opacity: 0.45; }
  40% { transform: translateY(-4px); opacity: 1; }
}
`;

const LAUNCHER_SVG = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"/></svg>`;
const SEND_SVG = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`;

export interface ThemeColors {
  launcherBg: string;
  headerBg: string;
  headerText: string;
  avatarBg: string;
  avatarText: string;
  panelBg: string;
  userBubble: string;
  userText: string;
  assistantBubble: string;
  assistantText: string;
  inputBg: string;
  inputBorder: string;
  inputFocus: string;
  sendBg: string;
  sendIcon: string;
  typingDot: string;
}

const LIGHT: ThemeColors = {
  launcherBg: "#C88889",
  headerBg: "#5D6E5C",
  headerText: "#FFFFFF",
  avatarBg: "#C88889",
  avatarText: "#FFFFFF",
  panelBg: "#FFFFFF",
  userBubble: "#C88889",
  userText: "#FFFFFF",
  assistantBubble: "#EFF3EF",
  assistantText: "#2A312A",
  inputBg: "#FFFFFF",
  inputBorder: "#C9D2C8",
  inputFocus: "#5D6E5C",
  sendBg: "#C88889",
  sendIcon: "#FFFFFF",
  typingDot: "#5D6E5C",
};

const DARK: ThemeColors = {
  launcherBg: "#C88889",
  headerBg: "#C88889",
  headerText: "#FFFFFF",
  avatarBg: "#5D6E5C",
  avatarText: "#FFFFFF",
  panelBg: "#121212",
  userBubble: "#C88889",
  userText: "#FFFFFF",
  assistantBubble: "#2F3A2F",
  assistantText: "#F3F4F6",
  inputBg: "#1C1C1C",
  inputBorder: "#465446",
  inputFocus: "#5D6E5C",
  sendBg: "#C88889",
  sendIcon: "#FFFFFF",
  typingDot: "#5D6E5C",
};

const SAFE_COLOR_REGEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function sanitizePrimaryColor(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return undefined;
  const trimmed = value.trim();
  if (SAFE_COLOR_REGEX.test(trimmed)) return trimmed;
  return undefined;
}

function hexToRgba(hex: string, alpha: number): string {
  const c = hex.replace("#", "");
  const full = c.length === 3 ? c.split("").map((ch) => ch + ch).join("") : c;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function injectStyles(theme: "light" | "dark", primaryColor?: string): void {
  if (typeof document === "undefined") return;
  const id = "uptut-chat-styles";
  if (document.getElementById(id)) return;
  const safeColor = sanitizePrimaryColor(primaryColor);
  const colors =
    theme === "dark"
      ? DARK
      : {
          ...LIGHT,
          ...(safeColor
            ? {
                launcherBg: safeColor,
                avatarBg: safeColor,
                userBubble: safeColor,
                sendBg: safeColor,
              }
            : {}),
        };
  const focusRing = hexToRgba(colors.inputFocus, 0.2);
  const style = document.createElement("style");
  style.id = id;
  style.textContent =
    CSS +
    `
  .uptut-chat-launcher { background: ${colors.launcherBg}; color: #fff; }
  .uptut-chat-panel { background: ${colors.panelBg}; }
  .uptut-chat-header { background: ${colors.headerBg}; color: ${colors.headerText}; }
  .uptut-chat-avatar { background: ${colors.avatarBg}; color: ${colors.avatarText}; }
  .uptut-chat-msg.user .uptut-chat-msg-bubble { background: ${colors.userBubble}; color: ${colors.userText}; }
  .uptut-chat-msg.assistant .uptut-chat-msg-bubble { background: ${colors.assistantBubble}; color: ${colors.assistantText}; }
  .uptut-chat-input-row textarea { background: ${colors.inputBg}; border-color: ${colors.inputBorder}; }
  .uptut-chat-input-row textarea:focus { border-color: ${colors.inputFocus}; box-shadow: 0 0 0 2px ${focusRing}; }
  .uptut-chat-send { background: ${colors.sendBg}; color: ${colors.sendIcon}; }
  .uptut-chat-typing-dots span { background: ${colors.typingDot}; }
  `;
  document.head.appendChild(style);
}

export function createLauncher(onClick: () => void, position: "bottom-right" | "bottom-left"): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.className = "uptut-chat-launcher";
  btn.setAttribute("aria-label", "Open chat");
  btn.innerHTML = LAUNCHER_SVG;
  if (position === "bottom-left") {
    btn.style.left = "24px";
    btn.style.right = "auto";
  }
  btn.addEventListener("click", onClick);
  return btn;
}

export function createPanel(
  headerTitle: string,
  onSend: (text: string) => void,
  position: "bottom-right" | "bottom-left",
  onClose: () => void
): { root: HTMLDivElement; messagesEl: HTMLDivElement; inputEl: HTMLTextAreaElement } {
  const root = document.createElement("div");
  root.className = "uptut-chat-panel hidden";
  if (position === "bottom-left") {
    root.style.left = "24px";
    root.style.right = "auto";
  }

  const header = document.createElement("div");
  header.className = "uptut-chat-header";
  const headerLeft = document.createElement("div");
  headerLeft.className = "uptut-chat-header-left";
  const avatar = document.createElement("div");
  avatar.className = "uptut-chat-avatar";
  avatar.textContent = "S";
  const meta = document.createElement("div");
  meta.className = "uptut-chat-header-meta";
  const title = document.createElement("div");
  title.className = "uptut-chat-header-title";
  title.textContent = headerTitle;
  const subtitle = document.createElement("div");
  subtitle.className = "uptut-chat-header-subtitle";
  subtitle.innerHTML = `<span class="uptut-chat-status-dot"></span>Uptut Team`;
  meta.appendChild(title);
  meta.appendChild(subtitle);
  headerLeft.appendChild(avatar);
  headerLeft.appendChild(meta);
  const closeBtn = document.createElement("button");
  closeBtn.className = "uptut-chat-close";
  closeBtn.setAttribute("type", "button");
  closeBtn.setAttribute("aria-label", "Close chat");
  closeBtn.textContent = "×";
  closeBtn.addEventListener("click", onClose);
  header.appendChild(headerLeft);
  header.appendChild(closeBtn);

  const messagesEl = document.createElement("div");
  messagesEl.className = "uptut-chat-messages";

  const inputRow = document.createElement("div");
  inputRow.className = "uptut-chat-input-row";
  const input = document.createElement("textarea");
  input.placeholder = "Type your message...";
  input.rows = 1;
  const sendBtn = document.createElement("button");
  sendBtn.className = "uptut-chat-send";
  sendBtn.setAttribute("aria-label", "Send");
  sendBtn.innerHTML = SEND_SVG;

  function doSend() {
    const t = input.value.trim();
    if (!t) return;
    onSend(t);
    input.value = "";
  }
  sendBtn.addEventListener("click", doSend);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      doSend();
    }
  });

  inputRow.appendChild(input);
  inputRow.appendChild(sendBtn);
  root.appendChild(header);
  root.appendChild(messagesEl);
  root.appendChild(inputRow);

  return { root, messagesEl, inputEl: input };
}

export function appendMessage(
  messagesEl: HTMLDivElement,
  role: "user" | "assistant",
  content: string
): void {
  const wrap = document.createElement("div");
  wrap.className = `uptut-chat-msg ${role}`;
  const bubble = document.createElement("div");
  bubble.className = "uptut-chat-msg-bubble";
  bubble.textContent = content;
  wrap.appendChild(bubble);
  messagesEl.appendChild(wrap);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

export function showTyping(messagesEl: HTMLDivElement, show: boolean): void {
  let el = messagesEl.querySelector(".uptut-chat-typing") as HTMLDivElement | null;
  if (show) {
    if (!el) {
      el = document.createElement("div");
      el.className = "uptut-chat-typing";
      el.innerHTML =
        `Somya is typing <span class="uptut-chat-typing-dots">` +
        "<span></span><span></span><span></span>" +
        "</span>";
      messagesEl.appendChild(el);
    }
    messagesEl.scrollTop = messagesEl.scrollHeight;
  } else if (el) {
    el.remove();
  }
}

function isSafeBookingUrl(url: string): boolean {
  try {
    const u = new URL(url, "https://dummy.invalid");
    return u.protocol === "https:";
  } catch {
    return false;
  }
}

export function appendBookingCta(messagesEl: HTMLDivElement, bookingUrl: string): void {
  if (!isSafeBookingUrl(bookingUrl)) return;
  const wrap = document.createElement("div");
  wrap.className = "uptut-chat-msg assistant";
  const bubble = document.createElement("div");
  bubble.className = "uptut-chat-msg-bubble";
  const a = document.createElement("a");
  a.href = bookingUrl;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.textContent = "Book a call";
  a.className = "uptut-chat-booking-link";
  bubble.appendChild(a);
  wrap.appendChild(bubble);
  messagesEl.appendChild(wrap);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}
