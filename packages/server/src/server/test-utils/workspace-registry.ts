import path from "node:path";
import type { Logger } from "pino";

import { readStoredWorkspaceJson } from "../../../../../scripts/copy-stored-workspaces.mjs";
import { createTestLogger } from "../../test-utils/test-logger.js";
import { openDaemonDatabase, type DaemonDatabase } from "../database/index.js";
import { SqliteWorkspaceRegistry, workspaceRegistrySchema } from "../sqlite-workspace-registry.js";
import type { PersistedWorkspaceRecord } from "../workspace-registry.js";
import { queryPlan, type RecordedQuery } from "./database.js";

/** In memory unless `databasePath` is given. A file database must be closed by the test. */
export function openTestWorkspaceDatabase(databasePath = ":memory:"): DaemonDatabase {
  return openDaemonDatabase({
    path: databasePath,
    modules: [workspaceRegistrySchema],
    logger: createTestLogger(),
  });
}

/** Two registries given one `database` behave like one home before and after a restart. */
export function createTestWorkspaceRegistry(options: {
  corsoHome: string;
  logger?: Logger;
  database?: DaemonDatabase;
}): SqliteWorkspaceRegistry {
  return new SqliteWorkspaceRegistry({
    corsoHome: options.corsoHome,
    logger: options.logger ?? createTestLogger(),
    database: options.database ?? openTestWorkspaceDatabase(),
  });
}

/** The steps of a recorded query's plan that walk the whole workspaces table, and all its steps. */
export function explainQuery(
  database: DaemonDatabase,
  query: RecordedQuery,
): { steps: string[]; tableScans: string[] } {
  const steps = queryPlan(database, query);
  return { steps, tableScans: steps.filter((step) => /^SCAN workspaces(?! USING)/.test(step)) };
}

/** The workspaces a daemon has stored in `corsoHome`, read without disturbing it. */
export function readStoredWorkspaces(corsoHome: string): PersistedWorkspaceRecord[] {
  const databasePath = path.join(corsoHome, "corso.db");
  const records = readStoredWorkspaceJson(databasePath);
  if (!records) throw new Error(`No stored workspaces at ${databasePath}`);
  return records.map((record) => JSON.parse(record));
}
