import type { Command } from "commander";

const resolutionHelp =
  "\nHub origin precedence: command origin/--hub, CORSO_HUB_URL, then the active stored login. Corso has no hosted Hub, so one of these must name yours.\nCredential precedence: --api-key, CORSO_HUB_API_KEY, then a stored login for the exact resolved origin.\n";

export function addHubResolutionHelp(command: Command): Command {
  return command.addHelpText("after", resolutionHelp);
}
