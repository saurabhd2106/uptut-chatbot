import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyWidgetToken } from "@/lib/security/request";
import { checkChatRateLimit } from "@/lib/security/rate-limit";
import { verifyTurnstile } from "@/lib/security/captcha";
import {
  checkInputBounds,
  checkContentPolicy,
  sanitizeOutput,
} from "@/lib/security/guardrails";
import { getAIProvider, LEAD_EXTRACTION_TOOL } from "@/lib/ai";
import { getSystemPrompt } from "@/lib/prompts";
import {
  computeLeadScore,
  isQualified,
  buildIntent,
} from "@/lib/intent";
import {
  upsertChatSession,
  appendChatMessage,
  upsertLeadProfile,
  recordLeadEvent,
  upsertPartialLead,
} from "@/lib/firebase";
import { notifySlackLead } from "@/lib/slack";
import { getBookingLink } from "@/lib/booking";
import { syncLeadToCrm } from "@/lib/crm";
import type { PageCategory } from "@uptut/shared";
import type { Lead } from "@uptut/shared";

const BodySchema = z.object({
  message: z.string(),
  context: z.object({
    sessionId: z.string(),
    url: z.string().optional(),
    title: z.string().optional(),
    pathCategory: z.string().optional(),
    landingPath: z.string().optional(),
    firstSeenAt: z.string().optional(),
    utmSource: z.string().optional(),
    utmCampaign: z.string().optional(),
  }).optional(),
  history: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string(),
  })).optional(),
  turnstileToken: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const token = req.headers.get("x-uptut-widget-token") ?? null;
  const auth = verifyWidgetToken(req, token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const rateLimit = checkChatRateLimit(req);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }
  try {
    const raw = await req.json();
    const parsed = BodySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid body", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const { message, context, history = [], turnstileToken } = parsed.data;
    const captchaResult = await verifyTurnstile(req, turnstileToken ?? null);
    if (!captchaResult.ok) {
      return NextResponse.json({ error: captchaResult.error }, { status: 400 });
    }
    const bounds = checkInputBounds(message, history);
    if (!bounds.ok) {
      return NextResponse.json({ error: bounds.error }, { status: 400 });
    }
    const policy = checkContentPolicy(bounds.message);
    if (!policy.allowed) {
      return NextResponse.json({
        reply: policy.safeResponse,
      });
    }
    const pathCategory = (context?.pathCategory as PageCategory) ?? "unknown";
    const assistantReplyCount = bounds.history.reduce(
      (count, item) => count + (item.role === "assistant" ? 1 : 0),
      0
    );

    const systemPrompt = getSystemPrompt({
      pathCategory,
      pageContext: context?.url ? `Page: ${context.url}` : undefined,
      assistantReplyCount,
    });

    const messages: Array<{ role: "user" | "assistant" | "system"; content: string }> = [
      { role: "system", content: systemPrompt },
    ];
    for (const h of bounds.history) {
      messages.push({ role: h.role, content: h.content });
    }
    messages.push({ role: "user", content: bounds.message });

    const provider = getAIProvider();
    const rawResponse = await provider.chat(messages, [LEAD_EXTRACTION_TOOL]);
    const response = {
      ...rawResponse,
      content: sanitizeOutput(rawResponse.content),
    };

    const lead: Partial<Lead> = {
      sourcePage: context?.landingPath ?? context?.url,
    };
    if (response.toolCalls?.length) {
      for (const tc of response.toolCalls) {
        if (tc.name === "update_lead" && tc.arguments && typeof tc.arguments === "object") {
          const args = tc.arguments as Record<string, unknown>;
          if (typeof args.name === "string") lead.name = args.name;
          if (typeof args.email === "string") lead.email = args.email;
          if (typeof args.phone === "string") lead.phone = args.phone;
          if (typeof args.topic === "string") lead.topic = args.topic;
          if (typeof args.company === "string") lead.company = args.company;
          if (typeof args.role === "string") lead.role = args.role;
          if (typeof args.teamSize === "string") lead.teamSize = args.teamSize;
          if (typeof args.goal === "string") lead.goal = args.goal;
          if (typeof args.timeline === "string") lead.timeline = args.timeline;
          if (typeof args.budgetSignal === "string") lead.budgetSignal = args.budgetSignal;
          if (typeof args.consent === "boolean") lead.consent = args.consent;
        }
      }
    }
    const score = computeLeadScore(lead);
    const qualified = isQualified(lead, score);
    const intent = buildIntent(lead, score);

    if (context?.sessionId) {
      try {
        const now = new Date().toISOString();
        await upsertChatSession({
          sessionId: context.sessionId,
          context: {
            landingPath: context.landingPath,
            pathCategory,
            firstSeenAt: context.firstSeenAt,
            utmSource: context.utmSource,
            utmCampaign: context.utmCampaign,
          },
          updatedAt: now,
        });
        await appendChatMessage({
          sessionId: context.sessionId,
          role: "user",
          content: message,
          timestamp: now,
        });
        await appendChatMessage({
          sessionId: context.sessionId,
          role: "assistant",
          content: response.content,
          timestamp: now,
        });
        if (lead.email && !qualified) {
          await upsertPartialLead({
            sessionId: context.sessionId,
            email: lead.email,
            name: lead.name,
            company: lead.company,
            context: {
              landingPath: context.landingPath,
              pathCategory,
              utmSource: context.utmSource,
              utmCampaign: context.utmCampaign,
            },
            lastMessageAt: now,
          });
        }
        if (qualified && lead.email) {
          const leadId = await upsertLeadProfile({
            ...lead,
            sessionId: context.sessionId,
            landingPath: context.landingPath,
            utmSource: context.utmSource,
            utmCampaign: context.utmCampaign,
            firstSeenAt: context.firstSeenAt,
            lastPageBeforeLead: context.landingPath ?? context.url,
            score: intent.score,
            tier: intent.tier,
            primaryIntent: intent.primaryIntent,
            createdAt: now,
            updatedAt: now,
          });
          await recordLeadEvent({
            leadId,
            sessionId: context.sessionId,
            event: "qualified",
            payload: { score, tier: intent.tier },
            timestamp: now,
          });
          const transcriptPreview = [...history, { role: "user" as const, content: message }, { role: "assistant" as const, content: response.content }]
            .map((m) => `${m.role}: ${m.content}`)
            .join("\n");
          await notifySlackLead({
            lead: { ...lead, score: intent.score, tier: intent.tier },
            sourcePage: context.landingPath ?? context.url,
            transcriptPreview,
          });
          await syncLeadToCrm({
            lead: { ...lead, score: intent.score, tier: intent.tier },
            transcriptSummary: transcriptPreview.slice(0, 1000),
            sourcePage: context.landingPath ?? context.url,
            utmSource: context.utmSource,
            utmCampaign: context.utmCampaign,
          });
        }
      } catch (firebaseErr) {
        const errName = firebaseErr instanceof Error ? firebaseErr.name : "FirebaseError";
        console.error("Firebase write failed:", errName);
      }
    }

    const bookingUrl = qualified && lead.email ? getBookingLink({ email: lead.email, name: lead.name }) : null;

    return NextResponse.json({
      reply: response.content,
      lead: Object.keys(lead).length > 1 ? { ...lead, score, tier: intent.tier } : undefined,
      qualified: qualified ? true : undefined,
      bookingUrl: bookingUrl ?? undefined,
    });
  } catch (err) {
    const name = err instanceof Error ? err.name : "Error";
    console.error("Chat API error:", name);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
