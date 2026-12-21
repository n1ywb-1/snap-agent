#!/usr/bin/env node

import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

interface GateDisposition {
  parseError: string | null;
  jingOk: boolean;
  semanticOk: boolean;
}

interface GateJson {
  parseError: string | null;
  jing: {
    ok: boolean;
  };
  semantic: {
    ok: boolean;
  };
}

interface ChildResult {
  exitCode: number | null;
  signal: NodeJS.Signals | null;
  stdout: string;
  stderr: string;
}

const repositoryRoot = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
);

async function requireJing(): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const child = spawn("jing", ["-c", "snap.rnc", "examples/square.xml"], {
      stdio: ["ignore", "ignore", "ignore"],
      cwd: repositoryRoot,
    });
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      child.kill();
      reject(new Error("Setup failure: Jing availability probe timed out."));
    }, 5000);

    child.once("error", (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(
        new Error(
          `Setup failure: Jing is not available on PATH: ${error.message}`,
        ),
      );
    });
    child.once("close", (exitCode) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (exitCode !== 0) {
        reject(new Error(
          `Setup failure: Jing availability probe exited ${exitCode}.`,
        ));
        return;
      }
      resolve();
    });
  });
}

async function runSnapGate(
  args: string[],
  stdin: string | undefined = undefined,
): Promise<ChildResult> {
  return await new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      ["scripts/snap-gate.ts", ...args],
      {
        cwd: repositoryRoot,
        stdio: ["pipe", "pipe", "pipe"],
      },
    );
    let stdout = "";
    let stderr = "";

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk: string) => {
      stderr += chunk;
    });
    child.once("error", reject);
    child.once("close", (exitCode, signal) => {
      resolve({ exitCode, signal, stdout, stderr });
    });

    if (stdin === undefined) {
      child.stdin.end();
    } else {
      child.stdin.end(stdin, "utf8");
    }
  });
}

function assertGreenDisposition(
  result: ChildResult,
  label: string,
): GateDisposition {
  assert.equal(
    result.exitCode,
    0,
    `${label} should exit 0; stdout=${JSON.stringify(result.stdout)}; stderr=${JSON.stringify(result.stderr)}`,
  );
  assert.equal(
    result.stdout,
    "",
    `${label} should keep gate JSON on stderr, not stdout`,
  );

  let gate: GateJson;
  try {
    gate = JSON.parse(result.stderr.trim()) as GateJson;
  } catch (error) {
    assert.fail(
      `${label} should emit gate JSON on stderr; stderr=${JSON.stringify(result.stderr)}; ${String(error)}`,
    );
  }

  assert.equal(gate.parseError, null, `${label} should parse the XML`);
  assert.equal(gate.jing.ok, true, `${label} should pass Jing`);
  assert.equal(gate.semantic.ok, true, `${label} should pass semantic validation`);

  return {
    parseError: gate.parseError,
    jingOk: gate.jing.ok,
    semanticOk: gate.semantic.ok,
  };
}

await requireJing();

const squareXml = await readFile(
  join(repositoryRoot, "examples", "square.xml"),
  "utf8",
);
const temporaryDirectory = await mkdtemp(
  join(tmpdir(), "snap-gate-test-"),
);

try {
  const temporaryFixture = join(temporaryDirectory, "square.xml");
  await writeFile(temporaryFixture, squareXml, "utf8");

  const implicitStdin = await runSnapGate(
    [
      "--schema",
      "snap.rnc",
      "--manifest",
      "snap-10.manifest.json",
      "--json",
    ],
    squareXml,
  );
  const implicitDisposition = assertGreenDisposition(
    implicitStdin,
    "implicit stdin",
  );

  const fileInput = await runSnapGate([
    "--schema",
    "snap.rnc",
    "--manifest",
    "snap-10.manifest.json",
    "--json",
    temporaryFixture,
  ]);
  const fileDisposition = assertGreenDisposition(fileInput, "file input");

  const dashStdin = await runSnapGate(
    [
      "--schema",
      "snap.rnc",
      "--manifest",
      "snap-10.manifest.json",
      "--json",
      "-",
    ],
    squareXml,
  );
  assert.equal(
    dashStdin.exitCode,
    0,
    `dash stdin should accept "-" and reach the gate; stdout=${JSON.stringify(dashStdin.stdout)}; stderr=${JSON.stringify(dashStdin.stderr)}`,
  );
  const dashDisposition = assertGreenDisposition(dashStdin, "dash stdin");

  assert.deepEqual(dashDisposition, implicitDisposition);
  assert.deepEqual(fileDisposition, implicitDisposition);

  const ghostXml = squareXml.replace(
    '<block s="receiveGo"/>',
    '<block s="receiveGo"/><block var="ghost"/>',
  );
  const ghostFixture = join(temporaryDirectory, "ghost-variable.xml");
  await writeFile(ghostFixture, ghostXml, "utf8");

  const ghostRun = await runSnapGate([
    "--schema",
    "snap.rnc",
    "--manifest",
    "snap-10.manifest.json",
    "--json",
    ghostFixture,
  ]);
  assert.equal(ghostRun.exitCode, 3);
  const ghostGate = JSON.parse(ghostRun.stderr.trim()) as GateJson & {
    semantic: {
      ok: boolean;
      diagnostics: Array<{ code: string }>;
    };
  };
  assert.equal(ghostGate.semantic.ok, false);
  assert.ok(
    ghostGate.semantic.diagnostics.some(
      (diagnostic) => diagnostic.code === "UNDECLARED_VARIABLE",
    ),
  );

  const customBlockXml = squareXml.replace(
    '                        <blocks/>',
    '                        <blocks><block-definition s="echo %\'x\'" type="command" category="operators"><header/><code/><translations/><inputs><input type="%s" initial="1"/></inputs><script><block var="ghost"/></script></block-definition></blocks>',
  );
  const customBlockFixture = join(
    temporaryDirectory,
    "custom-block-variable.xml",
  );
  await writeFile(customBlockFixture, customBlockXml, "utf8");

  const customBlockRun = await runSnapGate([
    "--schema",
    "snap.rnc",
    "--manifest",
    "snap-10.manifest.json",
    "--json",
    customBlockFixture,
  ]);
  assert.equal(customBlockRun.exitCode, 3);
  const customBlockGate = JSON.parse(
    customBlockRun.stderr.trim(),
  ) as GateJson & {
    semantic: {
      ok: boolean;
      diagnostics: Array<{ code: string }>;
    };
  };
  assert.equal(customBlockGate.semantic.ok, false);
  assert.ok(
    customBlockGate.semantic.diagnostics.some(
      (diagnostic) => diagnostic.code === "UNDECLARED_VARIABLE",
    ),
  );

  const validCustomBlockXml = squareXml.replace(
    '                        <blocks/>',
    '                        <blocks><block-definition s="echo %\'x\'" type="command" category="operators"><header/><code/><translations/><inputs><input type="%s" initial="1"/></inputs><script><block var="x"/></script></block-definition></blocks>',
  );
  const validCustomBlockFixture = join(
    temporaryDirectory,
    "valid-custom-block-variable.xml",
  );
  await writeFile(validCustomBlockFixture, validCustomBlockXml, "utf8");

  const validCustomBlockRun = await runSnapGate([
    "--schema",
    "snap.rnc",
    "--manifest",
    "snap-10.manifest.json",
    "--json",
    validCustomBlockFixture,
  ]);
  assert.equal(validCustomBlockRun.exitCode, 0);
  const validCustomBlockGate = JSON.parse(
    validCustomBlockRun.stderr.trim(),
  ) as GateJson;
  assert.equal(validCustomBlockGate.semantic.ok, true);

  let crossScriptXml = squareXml.replace(
    '<script x="30" y="24"><block s="receiveGo"/>',
    '<script x="30" y="24"><block s="doDeclareVariables"><list><l>ghost</l></list></block><block s="receiveGo"/>',
  );
  crossScriptXml = crossScriptXml.replace(
    '</block><block s="up"/></script></scripts>',
    '</block><block s="up"/></script><script><block var="ghost"/></script></scripts>',
  );
  const crossScriptFixture = join(
    temporaryDirectory,
    "cross-script-variable.xml",
  );
  await writeFile(crossScriptFixture, crossScriptXml, "utf8");

  const crossScriptRun = await runSnapGate([
    "--schema",
    "snap.rnc",
    "--manifest",
    "snap-10.manifest.json",
    "--json",
    crossScriptFixture,
  ]);
  assert.equal(crossScriptRun.exitCode, 3);
  const crossScriptGate = JSON.parse(
    crossScriptRun.stderr.trim(),
  ) as GateJson & {
    semantic: {
      ok: boolean;
      diagnostics: Array<{ code: string }>;
    };
  };
  assert.equal(crossScriptGate.semantic.ok, false);
  assert.ok(
    crossScriptGate.semantic.diagnostics.some(
      (diagnostic) => diagnostic.code === "UNDECLARED_VARIABLE",
    ),
  );

  const invalidCases: Array<{
    label: string;
    args: string[];
    message: string;
  }> = [
    {
      label: "mixed file and dash",
      args: [
        "--schema",
        "snap.rnc",
        "--json",
        temporaryFixture,
        "-",
      ],
      message: "Cannot mix file input",
    },
    {
      label: "duplicate dash",
      args: [
        "--schema",
        "snap.rnc",
        "--json",
        "-",
        "-",
      ],
      message: "Only one '-' stdin input",
    },
    {
      label: "duplicate file",
      args: [
        "--schema",
        "snap.rnc",
        "--json",
        temporaryFixture,
        temporaryFixture,
      ],
      message: "Only one XML file argument",
    },
  ];

  for (const invalidCase of invalidCases) {
    const invalidRun = await runSnapGate(invalidCase.args);
    assert.equal(invalidRun.exitCode, 1, invalidCase.label);
    assert.ok(
      invalidRun.stderr.includes(invalidCase.message),
      `${invalidCase.label}: ${invalidRun.stderr}`,
    );
  }
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
