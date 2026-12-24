import { describe, expect, test } from "vitest";

import type { AgentSessionConfig } from "./agent-sdk-types.js";
import {
  hasInternalCorsoMcpServer,
  stripInternalCorsoMcpServer,
  withRuntimeCorsoMcpServer,
} from "./runtime-mcp-config.js";

const BASE_CONFIG: AgentSessionConfig = {
  provider: "claude",
  cwd: "/tmp/agent",
};

describe("withRuntimeCorsoMcpServer", () => {
  test("injects the corso MCP server without callerAgentId in the URL and with a bearer header", () => {
    const result = withRuntimeCorsoMcpServer({
      config: BASE_CONFIG,
      mcpBaseUrl: "http://127.0.0.1:7373/_internal/mcp/agents",
      mcpAuthToken: "cap-token",
    });

    expect(result.mcpServers?.corso).toEqual({
      type: "http",
      url: "http://127.0.0.1:7373/_internal/mcp/agents",
      headers: { Authorization: "Bearer cap-token" },
    });
    expect(hasInternalCorsoMcpServer(result)).toBe(true);
  });

  test("omits the header when no token is available", () => {
    const result = withRuntimeCorsoMcpServer({
      config: BASE_CONFIG,
      mcpBaseUrl: "http://127.0.0.1:7373/_internal/mcp/agents",
      mcpAuthToken: null,
    });

    expect(result.mcpServers?.corso).toEqual({
      type: "http",
      url: "http://127.0.0.1:7373/_internal/mcp/agents",
    });
  });

  test("does not inject when no MCP base URL is configured", () => {
    const result = withRuntimeCorsoMcpServer({
      config: BASE_CONFIG,
      mcpBaseUrl: null,
      mcpAuthToken: "cap-token",
    });

    expect(result.mcpServers).toBeUndefined();
    expect(hasInternalCorsoMcpServer(result)).toBe(false);
  });

  test("strips internal corso MCP servers with or without query params and bearer headers", () => {
    const strippedNew = stripInternalCorsoMcpServer({
      ...BASE_CONFIG,
      mcpServers: {
        corso: {
          type: "http",
          url: "http://127.0.0.1:7373/_internal/mcp/agents",
          headers: { Authorization: "Bearer secret-agent-token" },
        },
        custom: {
          type: "stdio",
          command: "custom-mcp",
        },
      },
    });
    expect(strippedNew.mcpServers).toEqual({
      custom: { type: "stdio", command: "custom-mcp" },
    });

    const strippedLegacy = stripInternalCorsoMcpServer({
      ...BASE_CONFIG,
      mcpServers: {
        corso: {
          type: "http",
          url: "http://127.0.0.1:7373/mcp/agents?callerAgentId=agent-1",
          headers: { Authorization: "Bearer legacy-token" },
        },
      },
    });
    expect(strippedLegacy.mcpServers).toBeUndefined();
  });
});
