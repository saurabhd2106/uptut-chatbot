const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL;
const SLACK_WEBHOOK_URL_HOT = process.env.SLACK_WEBHOOK_URL_HOT;
const SLACK_WEBHOOK_URL_WARM = process.env.SLACK_WEBHOOK_URL_WARM;
const SLACK_WEBHOOK_URL_NURTURE = process.env.SLACK_WEBHOOK_URL_NURTURE;
const MAX_RETRIES = 3;

function getWebhookForTier(tier: string | undefined): string | null {
  if (tier === "hot" && SLACK_WEBHOOK_URL_HOT) return SLACK_WEBHOOK_URL_HOT;
  if (tier === "warm" && SLACK_WEBHOOK_URL_WARM) return SLACK_WEBHOOK_URL_WARM;
  if (tier === "nurture" && SLACK_WEBHOOK_URL_NURTURE) return SLACK_WEBHOOK_URL_NURTURE;
  return SLACK_WEBHOOK_URL ?? null;
}

function buildLeadBlocks(lead: Record<string, unknown>, sourcePage?: string): Record<string, unknown>[] {
  const fieldTexts: string[] = [];
  const add = (label: string, value: unknown) => {
    if (value != null && value !== "") {
      fieldTexts.push(`*${label}:* ${String(value)}`);
    }
  };
  add("Name", lead.name);
  add("Email", lead.email);
  add("Company", lead.company);
  add("Role", lead.role);
  add("Team size", lead.teamSize);
  add("Goal", lead.goal);
  add("Timeline", lead.timeline);
  add("Score", lead.score);
  add("Tier", lead.tier);
  if (sourcePage) fieldTexts.push(`*Source page:* ${sourcePage}`);
  const fields = fieldTexts.slice(0, 10).map((text) => ({ type: "mrkdwn" as const, text }));
  return [
    { type: "section", text: { type: "mrkdwn" as const, text: "*New qualified lead from uptut.com*" } },
    { type: "section", fields },
  ];
}

export async function notifySlackLead(params: {
  lead: Record<string, unknown>;
  sourcePage?: string;
  transcriptPreview?: string;
}): Promise<boolean> {
  const webhookUrl = getWebhookForTier(params.lead.tier as string);
  if (!webhookUrl) {
    console.warn("No Slack webhook configured; skipping notification");
    return false;
  }
  const blocks = buildLeadBlocks(params.lead, params.sourcePage);
  if (params.transcriptPreview) {
    blocks.push({
      type: "section",
      text: {
        type: "mrkdwn",
        text: "*Transcript preview:*\n" + params.transcriptPreview.slice(0, 500),
      },
    });
  }
  const payload = { text: "New qualified lead from uptut.com", blocks };
  let lastErr: Error | null = null;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) return true;
      lastErr = new Error(`Slack webhook HTTP ${res.status}: ${await res.text()}`);
    } catch (e) {
      lastErr = e instanceof Error ? e : new Error(String(e));
    }
    if (attempt < MAX_RETRIES - 1) {
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
    }
  }
  console.error("Slack notification failed after retries:", lastErr);
  return false;
}
