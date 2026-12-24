import type { z } from "zod";
import type { BuiltInToolGroup, DaemonPermission } from "@corso/protocol/messages";
import type { ProviderCorsoToolsPolicy } from "@corso/protocol/provider-config";

export type CorsoToolGroup = BuiltInToolGroup | "voice" | "plugin";
export type CorsoToolScope = "agent" | "top-level" | "both";

export class CorsoToolInputError extends Error {
  readonly status = 400;

  constructor(
    message: string,
    readonly issues?: z.ZodError["issues"],
  ) {
    super(message);
    this.name = "CorsoToolInputError";
  }
}

export interface CorsoToolExecutionContext {
  signal?: AbortSignal;
  sendUpdate?: (update: CorsoToolResult) => void;
  /** Tells the caller the tool is still working. Absent when the caller did not ask for progress. */
  notifyProgress?: () => void;
}

export interface CorsoToolResult {
  content: Array<{ type: string; text?: string; [key: string]: unknown }>;
  structuredContent?: unknown;
  isError?: boolean;
}

export type CorsoToolOutputSchema = z.ZodRawShape | z.ZodType<Record<string, unknown>>;

export interface CorsoToolInlineImageOutput {
  /** Schema advertised to hosts whose script runtime reads only structuredContent. */
  outputSchema: CorsoToolOutputSchema;
  /** Returns structuredContent with image content block(s) projected; cannot alter content or isError. */
  projectStructuredContent(input: {
    readonly content: ReadonlyArray<CorsoToolResult["content"][number]>;
    readonly structuredContent: unknown;
  }): unknown;
}

export interface CorsoToolConfig {
  title?: string;
  description?: string;
  inputSchema?: z.ZodRawShape | z.ZodType;
  outputSchema?: CorsoToolOutputSchema;
  inlineImageOutput?: CorsoToolInlineImageOutput;
}

export interface CorsoToolDefinition extends CorsoToolConfig {
  name: string;
  description: string;
  group: CorsoToolGroup;
  scope: CorsoToolScope;
  permission: DaemonPermission;
  handler: (input: unknown, context: CorsoToolExecutionContext) => Promise<CorsoToolResult>;
}

export interface CorsoToolCatalog {
  tools: ReadonlyMap<string, CorsoToolDefinition>;
  getTool(name: string): CorsoToolDefinition | undefined;
  executeTool(
    name: string,
    input: unknown,
    context?: CorsoToolExecutionContext,
  ): Promise<CorsoToolResult>;
}

export interface CorsoToolRuntimeContext {
  callerAgentId?: string;
  corsoToolPolicy?: ProviderCorsoToolsPolicy;
  enableVoiceTools?: boolean;
  voiceOnly?: boolean;
}

export type CorsoToolCatalogFactory = (
  context: CorsoToolRuntimeContext,
) => CorsoToolCatalog | Promise<CorsoToolCatalog>;
