#!/usr/bin/env node

import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { access } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "..",
);
const workspaceRoot = resolve(repositoryRoot, "..");
const logoExecutable = process.env.UCBLOGO
  ? resolve(process.env.UCBLOGO)
  : resolve(workspaceRoot, "ucblogo-code", "ucblogo");
const logoLibrary = process.env.LOGOLIB
  ?? resolve(workspaceRoot, "ucblogo-code", "logolib");
const logoHelp = process.env.LOGOHELP
  ?? resolve(workspaceRoot, "ucblogo-code", "helpfiles");
const interpreterPath = resolve(
  repositoryRoot,
  "generated",
  "accessible-script-ucblogo.lg",
);
const fixturePath = "tests/asv-to-xml-valid.asv";

await access(logoExecutable);
await access(interpreterPath);

const commands = [
  `peg.runfile "${fixturePath}`,
  "bye",
  "",
].join("\n");
const { stdout, stderr, exitCode } = await new Promise<{
  stdout: string;
  stderr: string;
  exitCode: number | null;
}>((resolveResult, reject) => {
  const child = spawn(logoExecutable, [interpreterPath], {
    cwd: repositoryRoot,
    env: {
      ...process.env,
      LOGOLIB: logoLibrary,
      LOGOHELP: logoHelp,
    },
  });
  let output = "";
  let errorOutput = "";
  const timeout = setTimeout(() => {
    child.kill("SIGTERM");
  }, 15_000);

  child.stdout.setEncoding("utf8");
  child.stderr.setEncoding("utf8");
  child.stdout.on("data", (chunk: string) => {
    output += chunk;
  });
  child.stderr.on("data", (chunk: string) => {
    errorOutput += chunk;
  });
  child.on("error", reject);
  child.on("close", (code) => {
    clearTimeout(timeout);
    resolveResult({ stdout: output, stderr: errorOutput, exitCode: code });
  });
  child.stdin.end(commands);
});

assert.equal(exitCode, 0);
assert.equal(stderr, "");
assert.match(stdout, /ACCESSIBLE\.SCRIPT\.UCBLOGO\.POC\.READY/);
assert.match(stdout, /PARSE\.OK/);
assert.equal(stdout.match(/\bMOVE 100\b/g)?.length, 4);
assert.equal(stdout.match(/\bTURN 90\b/g)?.length, 4);
assert.match(stdout, /FINAL\.STATE 0 0 0/);
