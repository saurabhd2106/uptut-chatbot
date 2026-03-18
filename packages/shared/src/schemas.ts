import { z } from "zod";

/** Page taxonomy for context-aware prompts */
export const PageCategorySchema = z.enum([
  "training",
  "consulting",
  "article",
  "bootcamp",
  "assessment",
  "roadmap",
  "project",
  "tutorial",
  "unknown",
]);
export type PageCategory = z.infer<typeof PageCategorySchema>;

/** Session context sent by widget (URL, UTM, page type) */
export const SessionContextSchema = z.object({
  url: z.string().url(),
  title: z.string().optional(),
  referrer: z.string().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  utmTerm: z.string().optional(),
  utmContent: z.string().optional(),
  pathCategory: PageCategorySchema.optional(),
  landingPath: z.string().optional(),
  firstSeenAt: z.string().datetime().optional(),
});
export type SessionContext = z.infer<typeof SessionContextSchema>;

/** Extracted lead fields from conversation */
export const LeadSchema = z.object({
  name: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  topic: z.string().optional(),
  company: z.string().optional(),
  role: z.string().optional(),
  teamSize: z.string().optional(),
  goal: z.string().optional(),
  timeline: z.string().optional(),
  budgetSignal: z.string().optional(),
  sourcePage: z.string().optional(),
  consent: z.boolean().optional(),
  customFields: z.record(z.string()).optional(),
});
export type Lead = z.infer<typeof LeadSchema>;

/** Intent / qualification from conversation */
export const IntentSchema = z.object({
  primaryIntent: z.string().optional(),
  qualifiedFor: z.array(z.string()).optional(),
  score: z.number().min(0).max(100).optional(),
  tier: z.enum(["hot", "warm", "nurture"]).optional(),
});
export type Intent = z.infer<typeof IntentSchema>;

/** Slack notification payload (for typing; actual webhook is JSON) */
export const SlackPayloadSchema = z.object({
  text: z.string().optional(),
  blocks: z.array(z.record(z.unknown())).optional(),
});
export type SlackPayload = z.infer<typeof SlackPayloadSchema>;

/** Chat message for history */
export const ChatMessageSchema = z.object({
  role: z.enum(["user", "assistant", "system"]),
  content: z.string(),
  timestamp: z.string().datetime().optional(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

/** Lead profile stored in Firestore */
export const LeadProfileSchema = LeadSchema.merge(IntentSchema).extend({
  id: z.string().optional(),
  sessionId: z.string(),
  landingPath: z.string().optional(),
  utmSource: z.string().optional(),
  utmCampaign: z.string().optional(),
  firstSeenAt: z.string().optional(),
  lastPageBeforeLead: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type LeadProfile = z.infer<typeof LeadProfileSchema>;
