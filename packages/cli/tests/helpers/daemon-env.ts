import { rm } from "node:fs/promises";

/** What every test daemon runs with: no relay, and speech off unless the shell turns it on. */
export const TEST_DAEMON_ENV_DEFAULTS: Record<string, string> = {
  CORSO_RELAY_ENABLED: "false",
  CORSO_LOCAL_SPEECH_AUTO_DOWNLOAD: process.env.CORSO_LOCAL_SPEECH_AUTO_DOWNLOAD ?? "0",
  CORSO_DICTATION_ENABLED: process.env.CORSO_DICTATION_ENABLED ?? "0",
  CORSO_VOICE_MODE_ENABLED: process.env.CORSO_VOICE_MODE_ENABLED ?? "0",
};

/** `base` without inherited daemon settings, so a child only gets what a test passes. */
export function envWithoutCorso(base: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(base).filter(([key]) => !key.startsWith("CORSO_")));
}

/** Environment for a daemon process that owns `corsoHome`. */
export function isolatedDaemonEnv(input: { corsoHome: string; listen: string }): NodeJS.ProcessEnv {
  return {
    ...envWithoutCorso(),
    ...TEST_DAEMON_ENV_DEFAULTS,
    HOME: input.corsoHome,
    USERPROFILE: input.corsoHome,
    CORSO_HOME: input.corsoHome,
    CORSO_LISTEN: input.listen,
    CI: "true",
  };
}

/**
 * Removes a daemon's home. A provider CLI probed by that daemon can still be unpacking into it
 * after the daemon exits, so a directory that refills is retried.
 */
export async function removeDaemonHome(corsoHome: string): Promise<void> {
  await rm(corsoHome, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
