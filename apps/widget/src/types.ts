/** Page category inferred from path or set by embedder */
export type PageCategory =
  | "training"
  | "consulting"
  | "article"
  | "bootcamp"
  | "assessment"
  | "roadmap"
  | "project"
  | "tutorial"
  | "unknown";

/** Context sent with every request */
export interface SessionContext {
  url: string;
  title?: string;
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  pathCategory?: PageCategory;
  landingPath?: string;
  firstSeenAt?: string;
  sessionId: string;
}

/** Widget options when initializing */
export interface UptutChatOptions {
  apiBase?: string;
  theme?: "light" | "dark" | "auto";
  primaryColor?: string;
  position?: "bottom-right" | "bottom-left";
  /** Auto-open chat after N milliseconds on page; set <= 0 to disable */
  autoOpenDelayMs?: number;
  onOpen?: () => void;
  onMessage?: (role: "user" | "assistant", content: string) => void;
  onQualifiedLead?: (lead: Record<string, unknown>) => void;
  /** Override path-to-category mapping (path pattern -> category) */
  pathCategoryMap?: Record<string, PageCategory>;
}
