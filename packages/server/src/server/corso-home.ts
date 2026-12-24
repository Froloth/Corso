import os from "node:os";
import path from "node:path";

function expandHomeDir(input: string): string {
  if (input.startsWith("~/")) {
    return path.join(os.homedir(), input.slice(2));
  }
  if (input === "~") {
    return os.homedir();
  }
  return input;
}

export function resolveCorsoHome(env: NodeJS.ProcessEnv = process.env): string {
  // A blank value counts as unset: path.resolve("") is the working directory.
  const configured = env.CORSO_HOME?.trim() ? env.CORSO_HOME : "~/.corso";
  return path.resolve(expandHomeDir(configured));
}
