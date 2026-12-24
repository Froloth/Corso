import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve as resolvePath } from "node:path";

// Where the Corso CLI lives, for the PATH entry and CORSO_HOOK_CLI every terminal gets. Kept
// apart from terminal.ts so the daemon can resolve it without loading node-pty.

const require = createRequire(import.meta.url);
const CORSO_CLI_BIN_ENTRY = "@corso/cli/bin/corso";

export function resolveExternalProcessPath(filePath: string): string {
  return filePath.replace(/\.asar(?=[/\\]|$)/, ".asar.unpacked");
}

export function resolveCorsoCliBinDir(): string | null {
  const cliExecutable = resolveCorsoCliExecutablePath();
  return cliExecutable ? dirname(cliExecutable) : null;
}

export function resolveCorsoCliExecutablePath(): string | null {
  const configuredCli = process.env.CORSO_CLI?.trim();
  if (configuredCli) {
    return resolvePath(configuredCli);
  }

  const cliEntrypoint = resolveCorsoCliBinEntrypoint();
  if (!cliEntrypoint) {
    return null;
  }

  const externalCliEntrypoint = resolveExternalProcessPath(cliEntrypoint);
  const npmBinDir = findNpmBinDir(dirname(externalCliEntrypoint));
  if (npmBinDir) {
    const shim = resolveCorsoCliShim(npmBinDir);
    if (shim) {
      return shim;
    }
  }

  return externalCliEntrypoint;
}

function resolveCorsoCliBinEntrypoint(): string | null {
  try {
    return require.resolve(CORSO_CLI_BIN_ENTRY);
  } catch {
    return null;
  }
}

function findNpmBinDir(startPath: string): string | null {
  let current = startPath;
  while (true) {
    const candidate = join(current, "node_modules", ".bin");
    if (hasCorsoCliShim(candidate)) {
      return candidate;
    }

    const parent = dirname(current);
    if (parent === current) {
      return null;
    }
    current = parent;
  }
}

function hasCorsoCliShim(binDir: string): boolean {
  return resolveCorsoCliShim(binDir) !== null;
}

function resolveCorsoCliShim(binDir: string): string | null {
  for (const name of corsoCliShimNames()) {
    const candidate = join(binDir, name);
    if (existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function corsoCliShimNames(): string[] {
  return process.platform === "win32" ? ["corso.cmd", "corso.exe", "corso"] : ["corso"];
}
