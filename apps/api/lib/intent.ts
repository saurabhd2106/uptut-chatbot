import type { Lead, Intent } from "@uptut/shared";

/** Lead tier from score (0–100) */
export function scoreToTier(score: number): "hot" | "warm" | "nurture" {
  if (score >= 61) return "hot";
  if (score >= 31) return "warm";
  return "nurture";
}

/** Simple rule-based lead score from collected fields */
export function computeLeadScore(lead: Partial<Lead>): number {
  let score = 0;
  if (lead.email) score += 20;
  if (lead.name) score += 10;
  if (lead.company) score += 15;
  if (lead.role) score += 10;
  if (lead.teamSize) score += 10;
  if (lead.goal) score += 10;
  if (lead.timeline) score += 15;
  if (lead.budgetSignal) score += 10;
  if (lead.consent === true) score += 10;
  return Math.min(100, score);
}

/** Check if we have minimum for a qualified lead (email + consent or clear intent) */
export function isQualified(lead: Partial<Lead>, score: number): boolean {
  if (!lead.email) return false;
  if (lead.consent === true) return true;
  return score >= 50;
}

export function buildIntent(lead: Partial<Lead>, score: number): Intent {
  return {
    primaryIntent: lead.goal ?? undefined,
    qualifiedFor: [],
    score,
    tier: scoreToTier(score),
  };
}
