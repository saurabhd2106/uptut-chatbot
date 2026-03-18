/** Tool definition for lead-field extraction (OpenAI/Anthropic/Google compatible shape) */
export const LEAD_EXTRACTION_TOOL = {
  name: "update_lead",
  description:
    "Update or confirm lead information collected in sequence: name, email, optional phone, topic of interest, then other context.",
  parameters: {
    type: "object",
    properties: {
      name: { type: "string", description: "Full name" },
      email: { type: "string", description: "Email address" },
      phone: { type: "string", description: "Phone number (optional)" },
      topic: { type: "string", description: "Primary topic or service interest" },
      company: { type: "string", description: "Company or organization" },
      role: { type: "string", description: "Job role or title" },
      teamSize: { type: "string", description: "Team size or scale" },
      goal: { type: "string", description: "Stated goal or need" },
      timeline: { type: "string", description: "Timeline or urgency" },
      budgetSignal: { type: "string", description: "Budget or investment signal" },
      consent: { type: "boolean", description: "Consent to be contacted" },
    },
    additionalProperties: false,
  },
};

export const QUALIFY_LEAD_TOOL = {
  name: "qualify_lead",
  description: "Mark the lead as qualified and trigger notification. Call when you have at least email and clear intent (e.g. training for team, consulting need).",
  parameters: {
    type: "object",
    properties: {
      qualified: { type: "boolean" },
      summary: { type: "string", description: "One-line qualification summary" },
    },
    additionalProperties: false,
  },
};
