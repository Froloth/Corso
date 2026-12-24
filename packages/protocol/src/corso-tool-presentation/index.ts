import type { McpToolIdentity, ToolCallDetail } from "../agent-types.js";
import { getCorsoToolLeafName, isCorsoToolName } from "../tool-name-normalization.js";
import { getCorsoToolEntry, CORSO_TOOL_CATALOG, type CorsoToolName } from "./catalog.js";
import { toSummaryText } from "./summary-text.js";

export { legacyAgentNotificationToolCall } from "./agent-message.js";
export {
  buildCorsoToolDetailSections,
  type CorsoToolDetailField,
  type CorsoToolDetailSection,
} from "./detail-sections.js";
export { MAX_SUMMARY_CHARS } from "./summary-text.js";
export type { CorsoToolName };

export interface CorsoToolDisplayInput {
  toolName: string;
  mcp?: McpToolIdentity;
  detail: ToolCallDetail;
  /** Title of the agent named by the call's `agentId`, when the caller knows it. */
  targetAgentTitle?: string;
}

export interface CorsoToolDisplay {
  displayName: string;
  summary?: string;
}

export const CORSO_TOOL_NAMES = Object.keys(CORSO_TOOL_CATALOG) as readonly CorsoToolName[];

/** Returns null for tools outside the Corso namespace. */
export function buildCorsoToolDisplay(input: CorsoToolDisplayInput): CorsoToolDisplay | null {
  // Canonical details own internal lifecycle rows such as worktree setup.
  if (input.detail.type !== "unknown") return null;
  const leafName = corsoLeafName(input.toolName, input.mcp);
  if (!leafName) return null;
  const entry = getCorsoToolEntry(leafName);
  if (!entry) return { displayName: humanizeLeafName(leafName) };

  const toolInput = readToolInput(input.detail);
  const targetAgent = input.targetAgentTitle ?? readString(toolInput.agentId);
  const summary = formatContext(entry.context?.(toolInput, targetAgent));
  return { displayName: entry.label, ...(summary ? { summary } : {}) };
}

/** A semantic action label for summaries, sharing the tool presentation catalog. */
export function getCorsoToolActionLabel(toolName: string, mcp?: McpToolIdentity): string | null {
  const leafName = corsoLeafName(toolName, mcp);
  if (!leafName) return null;
  return getCorsoToolEntry(leafName)?.completedLabel ?? humanizeLeafName(leafName);
}

/** The agent a Corso call acts on, so callers can resolve its title. */
export function getCorsoToolTargetAgentId(
  toolName: string,
  detail: ToolCallDetail | undefined,
  mcp?: McpToolIdentity,
): string | null {
  if (!detail || !corsoLeafName(toolName, mcp)) return null;
  return readString(readToolInput(detail).agentId) ?? null;
}

function corsoLeafName(toolName: string, mcp: McpToolIdentity | undefined): string | null {
  if (isCorsoToolName(toolName, mcp)) return getCorsoToolLeafName(toolName, mcp);
  if (mcp) return null;
  const normalized = toolName.trim().toLowerCase();
  return normalized.startsWith("corso_") && !normalized.startsWith("corso__")
    ? normalized.slice("corso_".length)
    : null;
}

function readToolInput(detail: ToolCallDetail): Readonly<Record<string, unknown>> {
  if (detail.type !== "unknown") return {};
  const value = detail.input;
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function formatContext(value: unknown): string | undefined {
  if (typeof value === "string") return toSummaryText(value);
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) {
    const [first, ...rest] = value;
    const head = typeof first === "string" ? toSummaryText(first) : undefined;
    if (!head) return undefined;
    return rest.length > 0 ? `${head} +${rest.length}` : head;
  }
  return undefined;
}

function humanizeLeafName(leafName: string): string {
  const sentence = leafName
    .replace(/[._-]+/g, " ")
    .trim()
    .toLowerCase();
  return `${sentence[0]?.toUpperCase() ?? ""}${sentence.slice(1)}`;
}
