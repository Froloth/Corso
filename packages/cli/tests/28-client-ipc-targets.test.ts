#!/usr/bin/env npx tsx

import assert from "node:assert";
import { getDaemonHost, resolveDaemonPassword } from "../src/utils/client.js";
import { selectDaemonTarget } from "../src/utils/daemon-target.js";
import { resolveCliVersion } from "../src/version.js";

console.log("=== CLI IPC Target Helpers ===\n");

{
  const target = selectDaemonTarget(
    { home: "/tmp/selected-home" },
    { CORSO_HOST: "ignored:12345", CORSO_LISTEN: "ignored:23456" },
  );
  assert.deepStrictEqual(target, { kind: "instance", home: "/tmp/selected-home" });
  assert.strictEqual(getDaemonHost({ target }), "home /tmp/selected-home");
  assert.throws(() => selectDaemonTarget({}, { CORSO_HOME: "/tmp/a", CORSO_HOST: "unused:12345" }));
}

{
  console.log("Test 8: CLI app version resolves for daemon hello compatibility");
  assert.match(resolveCliVersion(), /^\d+\.\d+\.\d+/);
  console.log("✓ CLI app version resolves for daemon hello compatibility\n");
}

{
  console.log("Test 10: daemon password resolution prefers TCP URI query, falls back to env");
  const previousEnv = process.env.CORSO_PASSWORD;
  try {
    delete process.env.CORSO_PASSWORD;
    assert.strictEqual(
      resolveDaemonPassword("tcp://example.com:7373?ssl=true&password=query-secret"),
      "query-secret",
    );
    assert.strictEqual(resolveDaemonPassword("tcp://missing.example:7373"), undefined);
    assert.strictEqual(resolveDaemonPassword("example.com:7373"), undefined);

    process.env.CORSO_PASSWORD = "env-secret";
    assert.strictEqual(
      resolveDaemonPassword("tcp://example.com:7373?ssl=true&password=query-secret"),
      "query-secret",
      "URI password should take precedence over env var",
    );
    assert.strictEqual(
      resolveDaemonPassword("tcp://missing.example:7373"),
      "env-secret",
      "TCP host without query password should fall back to env var",
    );
    assert.strictEqual(
      resolveDaemonPassword("example.com:7373"),
      "env-secret",
      "Bare host should pick up env var password",
    );
    assert.strictEqual(resolveDaemonPassword("localhost:7373"), "env-secret");

    process.env.CORSO_PASSWORD = "";
    assert.strictEqual(
      resolveDaemonPassword("localhost:7373"),
      undefined,
      "Empty env var should be treated as unset",
    );
  } finally {
    if (previousEnv === undefined) {
      delete process.env.CORSO_PASSWORD;
    } else {
      process.env.CORSO_PASSWORD = previousEnv;
    }
  }
  console.log("✓ daemon password resolution prefers TCP URI query, falls back to env\n");
}

console.log("=== All CLI IPC target tests passed ===");
