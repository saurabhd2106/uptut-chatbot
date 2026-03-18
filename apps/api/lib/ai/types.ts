/** Generic chat message for any provider */
export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

/** Tool/function definition for structured extraction */
export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

/** Parsed tool call from model */
export interface ToolCall {
  name: string;
  arguments: Record<string, unknown>;
}

/** Response from provider */
export interface ChatResponse {
  content: string;
  toolCalls?: ToolCall[];
}

/** Provider-agnostic interface */
export interface AIProvider {
  chat(messages: ChatMessage[], tools?: ToolDefinition[]): Promise<ChatResponse>;
}
