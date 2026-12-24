import type { ToolCallDetail, McpToolIdentity } from "@corso/protocol/agent-types";
import { getCorsoToolTargetAgentId } from "@corso/protocol/corso-tool-presentation/index";
import { useSessionStore } from "@/stores/session-store";

/** Title of the agent a Corso tool call acts on, when this host knows it. */
export function useTargetAgentTitle(input: {
  serverId: string | undefined;
  toolName: string;
  mcp?: McpToolIdentity;
  detail: ToolCallDetail | undefined;
}): string | undefined {
  const agentId = getCorsoToolTargetAgentId(input.toolName, input.detail, input.mcp);
  const { serverId } = input;
  return useSessionStore((state) => {
    if (!serverId || !agentId) return undefined;
    const session = state.sessions[serverId];
    const agent = session?.agents.get(agentId) ?? session?.agentDetails.get(agentId);
    return agent?.title ?? undefined;
  });
}
