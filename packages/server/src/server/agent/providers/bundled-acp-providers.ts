import { findExecutableWithoutProbing } from "../../../executable-resolution/executable-resolution.js";
import type { ProviderOverride } from "../provider-launch-config.js";

/**
 * ACP agents Corso registers on its own when their CLI is installed. Ids and labels match the
 * app's ACP catalog (`packages/app/src/data/acp-provider-catalog.ts`) so icons and install
 * guides line up, and so a provider the user added from the catalog replaces the bundled one.
 *
 * Only CLIs with a distinctive binary name belong here: a binary that another tool also ships
 * (Kilo's `kilo` collides with the kilo editor) would turn up as a provider that fails to start.
 * Each agent reports its own models over ACP, so the model list follows the installed CLI.
 */
export interface BundledAcpProvider {
  id: string;
  label: string;
  description: string;
  command: [string, ...string[]];
  env?: Record<string, string>;
  options?: Record<string, unknown>;
}

export const BUNDLED_ACP_PROVIDERS: readonly BundledAcpProvider[] = [
  {
    id: "gemini",
    label: "Gemini CLI",
    description: "Google's official CLI for Gemini",
    command: ["gemini", "--acp"],
  },
  {
    id: "qwen-code",
    label: "Qwen Code",
    description: "Alibaba's Qwen coding assistant",
    command: ["qwen", "--acp", "--experimental-skills"],
  },
  {
    id: "grok",
    label: "Grok",
    description: "xAI's Grok Build agentic coding CLI",
    command: ["grok", "agent", "stdio"],
  },
  {
    id: "kimi",
    label: "Kimi Code CLI",
    description: "Moonshot AI's open-source terminal coding agent",
    command: ["kimi", "acp"],
  },
  {
    id: "cursor",
    label: "Cursor",
    description: "Cursor's coding agent",
    command: ["cursor-agent", "acp"],
  },
  {
    id: "kiro",
    label: "Kiro CLI",
    description: "Amazon's AI coding agent with native ACP support",
    command: ["kiro-cli", "acp"],
  },
  {
    id: "factory-droid",
    label: "Factory Droid",
    description: "Factory Droid - AI coding agent powered by Factory AI",
    command: ["droid", "exec", "--output-format", "acp-daemon"],
    env: {
      DROID_DISABLE_AUTO_UPDATE: "true",
      FACTORY_DROID_AUTO_UPDATE_ENABLED: "false",
    },
    options: { supportsMcpServers: false },
  },
  {
    id: "amp-acp",
    label: "Amp",
    description: "ACP wrapper for Amp - the frontier coding agent",
    command: ["amp-acp"],
  },
  {
    id: "traecli",
    label: "TRAE CLI",
    description: "ByteDance's official TRAE coding agent with native ACP support",
    command: ["traecli", "acp", "serve"],
  },
  {
    id: "codebuddy-code",
    label: "Codebuddy Code",
    description: "Tencent Cloud's official intelligent coding tool",
    command: ["codebuddy", "--acp"],
  },
  {
    id: "devin",
    label: "Devin CLI",
    description: "Cognition's Devin for Terminal via Agent Client Protocol",
    command: ["devin", "acp"],
  },
  {
    id: "junie",
    label: "Junie",
    description: "AI Coding Agent by JetBrains",
    command: ["junie", "--acp", "true"],
  },
  {
    id: "codewhale",
    label: "CodeWhale",
    description: "Terminal coding agent for DeepSeek V4 and open models",
    command: ["codewhale", "serve", "--acp"],
  },
  {
    id: "vtcode",
    label: "VT Code",
    description: "Open-source coding agent with multi-provider failover",
    command: ["vtcode", "acp"],
    env: { VT_ACP_ENABLED: "1", VT_ACP_ZED_ENABLED: "1" },
  },
];

export interface BundledAcpDetectionOptions {
  /** PATH to search. Defaults to the daemon's PATH, which desktop seeds from the login shell. */
  searchPath?: string;
}

/**
 * The bundled agents' executables found on PATH. Runs once when the provider runtime starts, so
 * a CLI installed later appears after a daemon restart.
 */
export async function detectBundledAcpExecutables(
  options: BundledAcpDetectionOptions = {},
): Promise<ReadonlySet<string>> {
  const executables = [...new Set(BUNDLED_ACP_PROVIDERS.map((provider) => provider.command[0]))];
  const found = await Promise.all(
    executables.map(async (name) =>
      (await findExecutableWithoutProbing(name, { path: options.searchPath, cwd: process.cwd() }))
        ? name
        : null,
    ),
  );
  return new Set(found.filter((name): name is string => name !== null));
}

function mergeBundledOverride(
  bundled: BundledAcpProvider,
  user: ProviderOverride | undefined,
): ProviderOverride {
  const base: ProviderOverride = {
    extends: "acp",
    label: bundled.label,
    description: bundled.description,
    command: [...bundled.command],
    ...(bundled.env ? { env: { ...bundled.env } } : {}),
    ...(bundled.options ? { options: { ...bundled.options } } : {}),
  };
  if (!user) {
    return base;
  }
  const env = bundled.env || user.env ? { ...bundled.env, ...user.env } : undefined;
  return { ...base, ...user, extends: "acp", ...(env ? { env } : {}) };
}

/**
 * Provider overrides with the bundled ACP agents folded in. A user entry that sets `extends`
 * replaces the bundled one outright. A user entry without `extends` (`enabled`, `env`, `order`,
 * `command`) layers over it, with `env` merged key by key. A bundled agent is left out when its
 * CLI was not detected (unless the user gave it a `command`), and when a built-in or plugin
 * provider already owns the id.
 */
export function withBundledAcpProviders(input: {
  overrides: Record<string, ProviderOverride>;
  reservedIds: ReadonlySet<string>;
  installedExecutables: ReadonlySet<string>;
}): Record<string, ProviderOverride> {
  const result: Record<string, ProviderOverride> = { ...input.overrides };
  for (const bundled of BUNDLED_ACP_PROVIDERS) {
    if (input.reservedIds.has(bundled.id)) continue;
    const user = input.overrides[bundled.id];
    if (user?.extends) continue;
    if (!user?.command && !input.installedExecutables.has(bundled.command[0])) continue;
    result[bundled.id] = mergeBundledOverride(bundled, user);
  }
  return result;
}
