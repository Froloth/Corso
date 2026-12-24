import type { AgentSessionConfig, McpServerConfig } from "./agent-sdk-types.js";

export const CORSO_MCP_SERVER_NAME = "corso";
const CORSO_MCP_PATHNAMES = new Set(["/_internal/mcp/agents", "/mcp/agents"]);

export function hasInternalCorsoMcpServer(config: AgentSessionConfig): boolean {
  const corsoServer = config.mcpServers?.[CORSO_MCP_SERVER_NAME];
  return corsoServer !== undefined && isInternalCorsoMcpServer(corsoServer);
}

export function stripInternalCorsoMcpServer(config: AgentSessionConfig): AgentSessionConfig {
  const mcpServers = config.mcpServers;
  if (!mcpServers) {
    return config;
  }

  const corsoServer = mcpServers[CORSO_MCP_SERVER_NAME];
  if (!corsoServer || !isInternalCorsoMcpServer(corsoServer)) {
    return config;
  }

  const nextMcpServers = { ...mcpServers };
  delete nextMcpServers[CORSO_MCP_SERVER_NAME];

  const next = { ...config };
  if (Object.keys(nextMcpServers).length > 0) {
    next.mcpServers = nextMcpServers;
  } else {
    delete next.mcpServers;
  }
  return next;
}

export function withRuntimeCorsoMcpServer(params: {
  config: AgentSessionConfig;
  mcpBaseUrl: string | null;
  /**
   * Per-agent capability token authenticating the injected connection to the
   * daemon's `/_internal/mcp/agents` endpoint and binding the caller identity server-side.
   */
  mcpAuthToken: string | null;
}): AgentSessionConfig {
  const storedConfig = stripInternalCorsoMcpServer(params.config);
  if (!params.mcpBaseUrl || storedConfig.mcpServers?.[CORSO_MCP_SERVER_NAME]) {
    return storedConfig;
  }

  return {
    ...storedConfig,
    mcpServers: {
      [CORSO_MCP_SERVER_NAME]: {
        type: "http",
        url: params.mcpBaseUrl,
        ...(params.mcpAuthToken
          ? { headers: { Authorization: `Bearer ${params.mcpAuthToken}` } }
          : {}),
      },
      ...storedConfig.mcpServers,
    },
  };
}

function isInternalCorsoMcpServer(config: McpServerConfig): boolean {
  if (config.type !== "http" && config.type !== "sse") {
    return false;
  }

  try {
    return CORSO_MCP_PATHNAMES.has(new URL(config.url).pathname);
  } catch {
    return false;
  }
}
