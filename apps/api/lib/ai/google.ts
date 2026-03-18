import { GoogleGenerativeAI } from "@google/generative-ai";
import type { ChatMessage, ChatResponse, ToolCall, ToolDefinition } from "./types";

function mapRole(role: "user" | "assistant" | "system"): "user" | "model" {
  if (role === "assistant") return "model";
  return "user";
}

export function createGoogleProvider(apiKey: string): import("./types").AIProvider {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  return {
    async chat(messages: ChatMessage[], _tools?: ToolDefinition[]): Promise<ChatResponse> {
      const chat = model.startChat({
        history: messages
          .filter((m) => m.role !== "system")
          .slice(0, -1)
          .map((m) => ({
            role: mapRole(m.role),
            parts: [{ text: m.content }],
          })),
      });
      const last = messages[messages.length - 1];
      if (!last || last.role !== "user") throw new Error("Last message must be user");
      const result = await chat.sendMessage(last.content);
      const response = result.response;
      const text = response.text() ?? "";
      const toolCalls: ToolCall[] = [];
      try {
        const fc = typeof response.functionCalls === "function" ? response.functionCalls() : undefined;
        if (fc && Array.isArray(fc) && fc.length) {
          for (const call of fc) {
            const raw = (call as unknown as { args?: string | Record<string, unknown> }).args;
            const args = typeof raw === "string" ? JSON.parse(raw) : (raw ?? {}) as Record<string, unknown>;
            toolCalls.push({
              name: (call as unknown as { name?: string }).name ?? "update_lead",
              arguments: args,
            });
          }
        }
      } catch {
        // no tool calls
      }
      return { content: text, toolCalls: toolCalls.length ? toolCalls : undefined };
    },
  };
}
