import { stripLinuxDesktopRuntimeEnv } from "./corso-env.js";

// Daemon configuration inputs. General provider credentials and executable/runtime
// controls remain available to managed launches and their agent processes.
export const DAEMON_SETTING_ENV_KEYS = [
  "MCP_DEBUG",
  "OPENAI_STT_BASE_URL",
  "OPENAI_TTS_BASE_URL",
  "CORSO_ALLOWED_HOSTS",
  "CORSO_APP_BASE_URL",
  "CORSO_CORS_ORIGINS",
  "CORSO_DICTATION_ENABLED",
  "CORSO_DICTATION_LANGUAGE",
  "CORSO_DICTATION_LOCAL_STT_MODEL",
  "CORSO_DICTATION_STT_PROVIDER",
  "CORSO_GIT_CONCURRENCY",
  "CORSO_GIT_MAX_PROCESSES_PER_SECOND",
  "CORSO_GIT_MAX_PROCESS_CONCURRENCY",
  "CORSO_HOSTNAMES",
  "CORSO_LISTEN",
  "CORSO_LOCAL_MODELS_DIR",
  "CORSO_LOG",
  "CORSO_LOG_CONSOLE_FORMAT",
  "CORSO_LOG_CONSOLE_LEVEL",
  "CORSO_LOG_FILE_LEVEL",
  "CORSO_LOG_FILE_PATH",
  "CORSO_LOG_FILE_ROTATE_COUNT",
  "CORSO_LOG_FILE_ROTATE_SIZE",
  "CORSO_LOG_FORMAT",
  "CORSO_LOG_LEVEL",
  "CORSO_LOG_ROTATE_COUNT",
  "CORSO_LOG_ROTATE_SIZE",
  "CORSO_PASSWORD",
  "CORSO_PLUGIN_REGISTRY",
  "CORSO_RELAY_ENABLED",
  "CORSO_RELAY_ENDPOINT",
  "CORSO_RELAY_PUBLIC_ENDPOINT",
  "CORSO_RELAY_PUBLIC_USE_TLS",
  "CORSO_RELAY_USE_TLS",
  // COMPAT(serviceProxyRemoved): added in v0.19.0, remove after 2027-06-01.
  // Kept here so startup deprecation checks can detect and warn on legacy env vars.
  "CORSO_SERVICE_PROXY_ENABLED",
  "CORSO_SERVICE_PROXY_LISTEN",
  "CORSO_SERVICE_PROXY_PUBLIC_BASE_URL",
  "CORSO_TRUSTED_PROXIES",
  "CORSO_VOICE_LANGUAGE",
  "CORSO_VOICE_LLM_PROVIDER",
  "CORSO_VOICE_LOCAL_STT_MODEL",
  "CORSO_VOICE_LOCAL_TTS_MODEL",
  "CORSO_VOICE_LOCAL_TTS_SPEAKER_ID",
  "CORSO_VOICE_LOCAL_TTS_SPEED",
  "CORSO_VOICE_MODE_ENABLED",
  "CORSO_VOICE_STT_PROVIDER",
  "CORSO_VOICE_TTS_PROVIDER",
  "CORSO_VOICE_TURN_DETECTION_PROVIDER",
  "CORSO_WEB_UI_DIST_DIR",
  "CORSO_WEB_UI_ENABLED",
  "PORT",
  "STT_CONFIDENCE_THRESHOLD",
  "STT_MODEL",
  "TTS_MODEL",
  "TTS_VOICE",
] as const;

const CONFIG_CONTEXT_ENV_KEYS = [
  "CORSO_NODE_ENV",
  "CORSO_DESKTOP_MANAGED",
  "OPENAI_API_KEY",
  "OPENAI_BASE_URL",
  "OPENAI_STT_API_KEY",
  "OPENAI_TTS_API_KEY",
] as const;

export function configurationEnvironment(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  return Object.fromEntries(
    [...DAEMON_SETTING_ENV_KEYS, ...CONFIG_CONTEXT_ENV_KEYS].map((key) => [key, env[key]]),
  );
}

export function daemonLaunchEnvironment(input: {
  env: NodeJS.ProcessEnv;
  home: string;
  mode: "managed" | "deployment";
  desktopManaged?: boolean;
  platform?: NodeJS.Platform;
}): NodeJS.ProcessEnv {
  const env = { ...input.env };
  if (input.mode === "managed") {
    for (const key of DAEMON_SETTING_ENV_KEYS) delete env[key];
  }
  delete env.CORSO_HOST;
  delete env.CORSO_DESKTOP_MANAGED;
  stripLinuxDesktopRuntimeEnv(env, { platform: input.platform });
  env.CORSO_HOME = input.home;
  if (input.desktopManaged) env.CORSO_DESKTOP_MANAGED = "1";
  return env;
}
