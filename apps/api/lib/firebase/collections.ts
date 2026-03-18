import { getDb } from "./admin";
import type { LeadProfile } from "@uptut/shared";

function db() {
  const d = getDb();
  if (!d) throw new Error("Firebase not configured");
  return d;
}

export async function upsertChatSession(params: {
  sessionId: string;
  context: Record<string, unknown>;
  updatedAt: string;
}) {
  const col = db().collection("chatSessions");
  await col.doc(params.sessionId).set(
    {
      ...params.context,
      sessionId: params.sessionId,
      updatedAt: params.updatedAt,
    },
    { merge: true }
  );
}

export async function appendChatMessage(params: {
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}) {
  const col = db().collection("chatMessages");
  await col.add({
    sessionId: params.sessionId,
    role: params.role,
    content: params.content,
    timestamp: params.timestamp,
  });
}

export async function upsertLeadProfile(lead: Partial<LeadProfile> & { sessionId: string }): Promise<string> {
  const col = db().collection("leadProfiles");
  const dedupeKey = [lead.email, lead.company].filter(Boolean).join("|") || lead.sessionId;
  const id = lead.id ?? dedupeKey.replace(/\|/g, "_") + "_" + Date.now();
  const now = new Date().toISOString();
  await col.doc(id).set(
    {
      ...lead,
      id,
      createdAt: lead.createdAt ?? now,
      updatedAt: now,
    },
    { merge: true }
  );
  return id;
}

export async function recordLeadEvent(params: {
  leadId: string;
  sessionId: string;
  event: string;
  payload?: Record<string, unknown>;
  timestamp: string;
}) {
  const col = db().collection("leadEvents");
  await col.add({
    ...params,
    timestamp: params.timestamp,
  });
}

/** Partial/abandoned leads (have email but not qualified) for recovery flow */
export async function upsertPartialLead(params: {
  sessionId: string;
  email: string;
  name?: string;
  company?: string;
  context?: Record<string, unknown>;
  lastMessageAt: string;
}) {
  const col = db().collection("partialLeads");
  const docId = params.sessionId;
  await col.doc(docId).set(
    {
      ...params,
      updatedAt: params.lastMessageAt,
    },
    { merge: true }
  );
}
