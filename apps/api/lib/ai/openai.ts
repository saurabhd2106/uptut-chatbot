import OpenAI from "openai";
import type { ChatMessage, ChatResponse, ToolCall, ToolDefinition } from "./types";

export function createOpenAIProvider(apiKey: string): import("./types.js").AIProvider {
  const openai = new OpenAI({ apiKey });

  function toOpenAIMessages(messages: ChatMessage[]): OpenAI.ChatCompletionMessageParam[] {
    return messages.map((m) => {
      if (m.role === "system") return { role: "system", content: m.content };
      if (m.role === "user") return { role: "user", content: m.content };
      return { role: "assistant", content: m.content };
    });
  }

  return {
    async chat(messages: ChatMessage[], tools?: ToolDefinition[]): Promise<ChatResponse> {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: toOpenAIMessages(messages),
        tools: tools?.length
          ? tools.map((t) => ({
              type: "function" as const,
              function: {
                name: t.name,
                description: t.description,
                parameters: t.parameters,
              },
            }))
          : undefined,
      });
      const choice = completion.choices[0];
      const msg = choice?.message;
      const content = msg?.content ?? "";
      const toolCalls: ToolCall[] = [];
      if (msg?.tool_calls?.length) {
        for (const tc of msg.tool_calls) {
          const fn = tc.function;
          let args: Record<string, unknown> = {};
          try {
            args = fn?.arguments ? JSON.parse(fn.arguments) : {};
          } catch {
            args = {};
          }
          toolCalls.push({ name: fn?.name ?? "update_lead", arguments: args });
        }
      }
      return { content, toolCalls: toolCalls.length ? toolCalls : undefined };
    },
  };
}
