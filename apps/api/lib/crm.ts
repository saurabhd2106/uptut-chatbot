/**
 * Custom CRM integration: upsert lead with transcript summary and source attribution.
 * Set CRM_API_URL and CRM_API_KEY in env. Expects POST with JSON body.
 */

const CRM_API_URL = process.env.CRM_API_URL;
const CRM_API_KEY = process.env.CRM_API_KEY;

export async function syncLeadToCrm(params: {
  lead: Record<string, unknown>;
  transcriptSummary?: string;
  sourcePage?: string;
  utmSource?: string;
  utmCampaign?: string;
}): Promise<boolean> {
  if (!CRM_API_URL) {
    console.warn("CRM_API_URL not set; skipping CRM sync");
    return false;
  }
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (CRM_API_KEY) headers["Authorization"] = `Bearer ${CRM_API_KEY}`;
  const body = {
    ...params.lead,
    transcriptSummary: params.transcriptSummary,
    sourcePage: params.sourcePage,
    utmSource: params.utmSource,
    utmCampaign: params.utmCampaign,
  };
  try {
    const res = await fetch(CRM_API_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      console.error("CRM sync failed:", res.status, await res.text());
      return false;
    }
    return true;
  } catch (e) {
    console.error("CRM sync error:", e);
    return false;
  }
}
