import type { ProviderCorsoToolsPolicy } from "@corso/protocol/provider-config";

interface ProviderCorsoToolSettings {
  corsoTools?: ProviderCorsoToolsPolicy;
}

export function resolveCorsoToolPolicy(
  providerId: string,
  providerSettings: Readonly<Record<string, ProviderCorsoToolSettings>> | undefined,
): ProviderCorsoToolsPolicy | undefined {
  return providerSettings?.[providerId]?.corsoTools;
}

export function isCorsoToolEnabled(
  policy: ProviderCorsoToolsPolicy | undefined,
  toolName: string,
): boolean {
  if (toolName === "speak") {
    return true;
  }
  if (!isCorsoToolPolicyEnabled(policy)) {
    return false;
  }
  return !policy?.disabledTools?.includes(toolName);
}

export function isCorsoToolPolicyEnabled(policy: ProviderCorsoToolsPolicy | undefined): boolean {
  return policy?.enabled !== false;
}
