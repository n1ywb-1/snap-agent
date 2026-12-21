#!/usr/bin/env node

import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { DOMParser } from "@xmldom/xmldom";
const compilerModulePath = "./accessible-script-to-xml.ts";
const {
  compileAccessibleScriptToXml,
  parseAccessibleScript,
} = await import(compilerModulePath);

const execFileAsync = promisify(execFile);
const repositoryRoot = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
);
const fixturePath = join(
  repositoryRoot,
  "tests",
  "asv-to-xml-valid.asv",
);

const source = await readFile(fixturePath, "utf8");
const ast = parseAccessibleScript(source);

assert.equal(ast.length, 1);
assert.equal(ast[0]?.kind, "hatScript");
assert.equal(ast[0]?.event.kind, "greenFlag");
assert.equal(ast[0]?.body[0]?.kind, "pen");
assert.equal(ast[0]?.body[1]?.kind, "repeat");
assert.equal(ast[0]?.body[2]?.kind, "pen");

await assert.rejects(
  compileAccessibleScriptToXml(
    "when key space pressed\n    move 10 steps\nend\n"
  ),
  /Unsupported event "keyPressed"/
);

const xml = await compileAccessibleScriptToXml(source);
const doc = new DOMParser().parseFromString(xml, "text/xml");
const blocks = Array.from(doc.getElementsByTagName("block"))
  .map((block) => block.getAttribute("s"));

assert.deepEqual(blocks, ["receiveGo", "down", "doRepeat", "forward", "turn", "up"]);

const repeat = doc.getElementsByTagName("block").item(2);
assert.ok(repeat);
assert.equal(repeat.getAttribute("s"), "doRepeat");
assert.equal(
  Array.from(repeat.childNodes)
    .filter((node) => node.nodeType === 1)
    .map((node) => node.nodeName)
    .join(","),
  "l,script"
);
assert.equal(repeat.getElementsByTagName("l").item(0)?.textContent, "4");

const nested = repeat.getElementsByTagName("script").item(0);
assert.ok(nested);
assert.equal(nested.getElementsByTagName("l").item(0)?.textContent, "100");
assert.equal(nested.getElementsByTagName("l").item(1)?.textContent, "90");

const projectNotes = "What: A test project.\nDocs: https://example.invalid/docs";
const notedXml = await compileAccessibleScriptToXml(
  source,
  "Accessible Script Notes Test",
  projectNotes,
);
const notedDoc = new DOMParser().parseFromString(notedXml, "text/xml");
const noteElements = notedDoc.getElementsByTagName("notes");
assert.equal(noteElements.length, 2);
assert.equal(noteElements.item(0)?.textContent, projectNotes);
assert.equal(noteElements.item(1)?.textContent, projectNotes);
assert.equal(
  notedDoc.getElementsByTagName("scene").item(0)?.getAttribute("name"),
  "Accessible Script Notes Test",
);

const temporaryDirectory = await mkdtemp(join(tmpdir(), "asv-to-xml-"));
const outputPath = join(temporaryDirectory, "generated.xml");

try {
  await writeFile(outputPath, `${xml}\n`, "utf8");
  await execFileAsync(
    process.execPath,
    [
      "scripts/snap-gate.ts",
      "--schema",
      "snap.rnc",
      "--manifest",
      "snap-10.manifest.json",
      "--json",
      outputPath,
    ],
    { cwd: repositoryRoot }
  );

  for (const exampleName of [
    "fibonacci",
    "fizzbuzz",
    "fractal-tree",
    "proper-tail-calls",
    "square",
  ]) {
    const exampleSource = await readFile(
      join(repositoryRoot, "examples", `${exampleName}.asv`),
      "utf8",
    );
    const exampleXml = await compileAccessibleScriptToXml(
      exampleSource,
      `SnapScript ${exampleName}`,
    );
    const examplePath = join(temporaryDirectory, `${exampleName}.xml`);
    await writeFile(examplePath, `${exampleXml}\n`, "utf8");
    await execFileAsync(
      process.execPath,
      [
        "scripts/snap-gate.ts",
        "--schema",
        "snap.rnc",
        "--manifest",
        "snap-10.manifest.json",
        "--json",
        examplePath,
      ],
      { cwd: repositoryRoot },
    );
  }
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
