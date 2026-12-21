#!/usr/bin/env node

import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { access, copyFile, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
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
const temporaryDirectory = await mkdtemp(join(tmpdir(), "snap-asv-edit-"));
const editableFixturePath = join(temporaryDirectory, "program.asv");

await access(logoExecutable);
await access(interpreterPath);
await copyFile(
  resolve(repositoryRoot, fixturePath),
  editableFixturePath,
);
const originalAsv = await readFile(editableFixturePath, "utf8");

interface LogoRun {
  stdout: string;
  stderr: string;
  exitCode: number | null;
}

async function runLogo(commands: string[], timeoutMs = 15_000): Promise<LogoRun> {
  return await new Promise<LogoRun>((resolveResult, reject) => {
    const child = spawn(logoExecutable, [interpreterPath], {
      cwd: repositoryRoot,
      env: {
        ...process.env,
        LOGOLIB: logoLibrary,
        LOGOHELP: logoHelp,
        EDITOR: "/bin/cat",
      },
    });
    let output = "";
    let errorOutput = "";
    const timeout = setTimeout(() => {
      child.kill("SIGTERM");
    }, timeoutMs);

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
    child.stdin.end([...commands, "bye", ""].join("\n"));
  });
}

const commands = [
  `peg.runfile "${fixturePath}`,
  `peg.editasv "${editableFixturePath}`,
  'po "peg.asv.program',
  "peg.editgrammar",
  "edall",
  `print (sentence "PEG.SOURCE.GLOBAL? namep "peg.source)`,
  `print (sentence "PEG.FURTHEST.GLOBAL? namep "peg.furthest)`,
  `peg.runfile "${fixturePath}`,
];
let stdout = "";
let stderr = "";
let exitCode: number | null = null;
let editedAsv = "";
try {
  ({ stdout, stderr, exitCode } = await runLogo(commands));
  editedAsv = await readFile(editableFixturePath, "utf8");
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}

assert.equal(exitCode, 0);
assert.equal(stderr, "");
assert.match(stdout, /ACCESSIBLE\.SCRIPT\.UCBLOGO\.POC\.READY/);
assert.doesNotMatch(stdout, /No such line/);
assert.match(
  stdout,
  /to peg\.asv\.program\n  \[\|when green flag clicked\|\]\n  \[\|    pen down\|\]\n  \[\|    repeat 4\|\]/,
);
assert.doesNotMatch(stdout, /Make "peg\.rules \[\[/);
assert.match(stdout, /PARSE\.OK/);
assert.doesNotMatch(stdout, /You don't say what to do with/);
assert.doesNotMatch(stdout, /I don't know how/);
assert.equal(
  stdout.match(/(?:^|\n)PARSE\.OK(?:\r?\n|$)/g)?.length,
  3,
);
assert.equal(stdout.match(/\bMOVE 100\b/g)?.length, 12);
assert.equal(stdout.match(/\bTURN 90\b/g)?.length, 12);
assert.match(stdout, /FINAL\.STATE 0 0 0/);
assert.match(stdout, /PEG\.SOURCE\.GLOBAL\? false/);
assert.match(stdout, /PEG\.FURTHEST\.GLOBAL\? false/);
assert.equal(editedAsv, originalAsv);
await assert.rejects(
  access(resolve(repositoryRoot, "peg.asv.edit.lg")),
  { code: "ENOENT" },
);

async function runExample(path: string, timeoutMs = 15_000): Promise<string> {
  const result = await runLogo([
    `peg.runfile "${path}`,
    "print screenmode",
  ], timeoutMs);
  assert.equal(result.exitCode, 0);
  assert.equal(result.stderr, "");
  assert.match(result.stdout, /PARSE\.OK/);
  assert.doesNotMatch(result.stdout, /doesn't like/);
  assert.doesNotMatch(result.stdout, /don't say what to do with/);
  assert.doesNotMatch(result.stdout, /I don't know how/);
  return result.stdout;
}

const fibonacci = await runExample("examples/fibonacci.asv");
assert.match(fibonacci, /\n55\nFINAL\.STATE 0 0 0\n/);
assert.match(fibonacci, /\ntextscreen\n/);

const fizzbuzz = await runExample("examples/fizzbuzz.asv");
assert.match(
  fizzbuzz,
  /\n1\n2\nfizz\n4\nbuzz\nfizz\n7\n8\nfizz\nbuzz\n11\nfizz\n13\n14\nfizzbuzz\n/,
);
assert.match(fizzbuzz, /\ntextscreen\n/);

const tree = await runExample("examples/fractal-tree.asv");
assert.match(tree, /\bMOVE 60 state:/);
assert.match(tree, /\bMOVE -60 state: 0 0 0/);
assert.match(tree, /FINAL\.STATE 0 0 0/);

const tailCalls = await runExample(
  "examples/proper-tail-calls.asv",
  60_000,
);
assert.match(tailCalls, /\n0\nFINAL\.STATE 0 0 0\n/);
assert.match(tailCalls, /\ntextscreen\n/);
