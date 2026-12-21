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

const setSaySource = `when green flag clicked
    set answer to 42
    say answer
end
`;
const setSayAst = parseAccessibleScript(setSaySource);
assert.equal(setSayAst.length, 1);
const setSayHat = setSayAst[0];
assert.ok(setSayHat);
assert.equal(setSayHat.kind, "hatScript");
if (setSayHat.kind !== "hatScript") {
  throw new Error("TP-ASV-1 setup: expected a hat script.");
}
assert.equal(setSayHat.body[0]?.kind, "set");
assert.equal(setSayHat.body[1]?.kind, "say");
const setSaySet = setSayHat.body[0];
assert.ok(setSaySet);
assert.equal(setSaySet.kind, "set");
if (setSaySet.kind !== "set") {
  throw new Error("TP-ASV-1 setup: expected a set statement.");
}
assert.equal(setSaySet.name, "answer");
assert.equal(setSaySet.value.kind, "number");
if (setSaySet.value.kind !== "number") {
  throw new Error("TP-ASV-1 setup: expected a numeric set value.");
}
assert.equal(setSaySet.value.value, 42);
const setSaySay = setSayHat.body[1];
assert.ok(setSaySay);
assert.equal(setSaySay.kind, "say");
if (setSaySay.kind !== "say") {
  throw new Error("TP-ASV-1 setup: expected a say statement.");
}
assert.equal(setSaySay.value.kind, "call");
if (setSaySay.value.kind !== "call") {
  throw new Error("TP-ASV-1 setup: expected an answer call expression.");
}
assert.equal(setSaySay.value.name, "answer");
assert.deepEqual(setSaySay.value.inputs, []);

const hatLoopSource = `when green flag clicked
    set limit to 3
    for index from 1 to limit
        say index
    end
end
`;
const hatLoopAst = parseAccessibleScript(hatLoopSource);
assert.equal(hatLoopAst.length, 1);
const hatLoopHat = hatLoopAst[0];
assert.ok(hatLoopHat);
assert.equal(hatLoopHat.kind, "hatScript");
if (hatLoopHat.kind !== "hatScript") {
  throw new Error("TP-ASV-2 setup: expected a hat script.");
}
assert.equal(hatLoopHat.body[0]?.kind, "set");
assert.equal(hatLoopHat.body[1]?.kind, "for");
const hatLoopSet = hatLoopHat.body[0];
assert.ok(hatLoopSet);
assert.equal(hatLoopSet.kind, "set");
if (hatLoopSet.kind !== "set") {
  throw new Error("TP-ASV-2 setup: expected a set statement.");
}
assert.equal(hatLoopSet.name, "limit");
assert.equal(hatLoopSet.value.kind, "number");
if (hatLoopSet.value.kind !== "number") {
  throw new Error("TP-ASV-2 setup: expected a numeric set value.");
}
assert.equal(hatLoopSet.value.value, 3);
const hatLoopFor = hatLoopHat.body[1];
assert.ok(hatLoopFor);
assert.equal(hatLoopFor.kind, "for");
if (hatLoopFor.kind !== "for") {
  throw new Error("TP-ASV-2 setup: expected a for statement.");
}
assert.equal(hatLoopFor.variable, "index");
assert.equal(hatLoopFor.start.kind, "number");
if (hatLoopFor.start.kind !== "number") {
  throw new Error("TP-ASV-2 setup: expected a numeric for start.");
}
assert.equal(hatLoopFor.start.value, 1);
assert.equal(hatLoopFor.end.kind, "call");
if (hatLoopFor.end.kind !== "call") {
  throw new Error("TP-ASV-2 setup: expected a limit call expression.");
}
assert.equal(hatLoopFor.end.name, "limit");
assert.deepEqual(hatLoopFor.end.inputs, []);
assert.equal(hatLoopFor.body[0]?.kind, "say");
const hatLoopSay = hatLoopFor.body[0];
assert.ok(hatLoopSay);
assert.equal(hatLoopSay.kind, "say");
if (hatLoopSay.kind !== "say") {
  throw new Error("TP-ASV-2 setup: expected a loop say statement.");
}
assert.equal(hatLoopSay.value.kind, "call");
if (hatLoopSay.value.kind !== "call") {
  throw new Error("TP-ASV-2 setup: expected an index call expression.");
}
assert.equal(hatLoopSay.value.name, "index");
assert.deepEqual(hatLoopSay.value.inputs, []);

const variableRepeatSource = `when green flag clicked
    set count to 3
    repeat count
        move 10 steps
    end
end
`;
const variableRepeatAst = parseAccessibleScript(variableRepeatSource);
assert.equal(variableRepeatAst.length, 1);
const variableRepeatHat = variableRepeatAst[0];
assert.ok(variableRepeatHat);
assert.equal(variableRepeatHat.kind, "hatScript");
if (variableRepeatHat.kind !== "hatScript") {
  throw new Error("TP-ASV-3 setup: expected a hat script.");
}
assert.equal(variableRepeatHat.body[0]?.kind, "set");
assert.equal(variableRepeatHat.body[1]?.kind, "repeat");
const variableRepeatSet = variableRepeatHat.body[0];
assert.ok(variableRepeatSet);
assert.equal(variableRepeatSet.kind, "set");
if (variableRepeatSet.kind !== "set") {
  throw new Error("TP-ASV-3 setup: expected a set statement.");
}
assert.equal(variableRepeatSet.name, "count");
assert.equal(variableRepeatSet.value.kind, "number");
if (variableRepeatSet.value.kind !== "number") {
  throw new Error("TP-ASV-3 setup: expected a numeric set value.");
}
assert.equal(variableRepeatSet.value.value, 3);
const variableRepeat = variableRepeatHat.body[1];
assert.ok(variableRepeat);
assert.equal(variableRepeat.kind, "repeat");
if (variableRepeat.kind !== "repeat") {
  throw new Error("TP-ASV-3 setup: expected a repeat statement.");
}
assert.equal(variableRepeat.count.kind, "call");
if (variableRepeat.count.kind !== "call") {
  throw new Error("TP-ASV-3 setup: expected a count call expression.");
}
assert.equal(variableRepeat.count.name, "count");
assert.deepEqual(variableRepeat.count.inputs, []);
assert.equal(variableRepeat.body[0]?.kind, "move");

const compoundRepeatSource = `when green flag clicked
    set count to 2
    repeat count plus 1
        move 10 steps
    end
end
`;
const compoundRepeatAst = parseAccessibleScript(compoundRepeatSource);
assert.equal(compoundRepeatAst.length, 1);
const compoundRepeatHat = compoundRepeatAst[0];
assert.ok(compoundRepeatHat);
assert.equal(compoundRepeatHat.kind, "hatScript");
if (compoundRepeatHat.kind !== "hatScript") {
  throw new Error("TP-ASV-4 setup: expected a hat script.");
}
assert.equal(compoundRepeatHat.body[0]?.kind, "set");
assert.equal(compoundRepeatHat.body[1]?.kind, "repeat");
const compoundRepeatSet = compoundRepeatHat.body[0];
assert.ok(compoundRepeatSet);
assert.equal(compoundRepeatSet.kind, "set");
if (compoundRepeatSet.kind !== "set") {
  throw new Error("TP-ASV-4 setup: expected a set statement.");
}
assert.equal(compoundRepeatSet.name, "count");
assert.equal(compoundRepeatSet.value.kind, "number");
if (compoundRepeatSet.value.kind !== "number") {
  throw new Error("TP-ASV-4 setup: expected a numeric set value.");
}
assert.equal(compoundRepeatSet.value.value, 2);
const compoundRepeat = compoundRepeatHat.body[1];
assert.ok(compoundRepeat);
assert.equal(compoundRepeat.kind, "repeat");
if (compoundRepeat.kind !== "repeat") {
  throw new Error("TP-ASV-4 setup: expected a repeat statement.");
}
assert.equal(compoundRepeat.count.kind, "binary");
if (compoundRepeat.count.kind !== "binary") {
  throw new Error("TP-ASV-4 setup: expected a binary repeat count.");
}
assert.equal(compoundRepeat.count.operator, "plus");
assert.equal(compoundRepeat.count.left.kind, "call");
if (compoundRepeat.count.left.kind !== "call") {
  throw new Error("TP-ASV-4 setup: expected a count call expression.");
}
assert.equal(compoundRepeat.count.left.name, "count");
assert.deepEqual(compoundRepeat.count.left.inputs, []);
assert.equal(compoundRepeat.count.right.kind, "number");
if (compoundRepeat.count.right.kind !== "number") {
  throw new Error("TP-ASV-4 setup: expected a numeric repeat operand.");
}
assert.equal(compoundRepeat.count.right.value, 1);
assert.equal(compoundRepeat.body[0]?.kind, "move");

const collisionSource = `to collide of assigned with index
    set assigned to 7
    for index from 1 to assigned
        say index
    end
end

when green flag clicked
    set assigned to 3
    for index from 1 to assigned
        say index
    end
    collide of 10 with 20
end
`;
const collisionAst = parseAccessibleScript(collisionSource);
assert.equal(collisionAst.length, 2);
const collisionDefinition = collisionAst[0];
assert.ok(collisionDefinition);
assert.equal(collisionDefinition.kind, "definition");
if (collisionDefinition.kind !== "definition") {
  throw new Error("TP-ASV-COLLISION setup: expected a custom definition.");
}
assert.deepEqual(collisionDefinition.inputs, ["assigned", "index"]);
const collisionHat = collisionAst[1];
assert.ok(collisionHat);
assert.equal(collisionHat.kind, "hatScript");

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
  const gateGeneratedXml = async (
    xml: string,
    outputName: string,
  ): Promise<void> => {
    const generatedPath = join(temporaryDirectory, outputName);
    await writeFile(generatedPath, `${xml}\n`, "utf8");
    const gateResult = await execFileAsync(
      process.execPath,
      [
        "scripts/snap-gate.ts",
        "--schema",
        "snap.rnc",
        "--manifest",
        "snap-10.manifest.json",
        "--json",
        generatedPath,
      ],
      { cwd: repositoryRoot },
    );
    const gateJson = JSON.parse(gateResult.stderr.toString().trim()) as {
      parseError: string | null;
      jing: { ok: boolean };
      semantic: { ok: boolean };
    };
    assert.equal(gateJson.parseError, null);
    assert.equal(gateJson.jing.ok, true);
    assert.equal(gateJson.semantic.ok, true);
  };

  const collisionXml = await compileAccessibleScriptToXml(collisionSource);
  const collisionDoc = new DOMParser().parseFromString(
    collisionXml,
    "text/xml",
  );
  const collisionHatScript = Array.from(
    collisionDoc.getElementsByTagName("script"),
  ).find((script) =>
    Array.from(script.getElementsByTagName("block")).some(
      (block) => block.getAttribute("s") === "receiveGo",
    ),
  );
  assert.ok(collisionHatScript);
  const collisionHatDeclarations = Array.from(
    collisionHatScript.getElementsByTagName("block"),
  ).filter(
    (block) => block.getAttribute("s") === "doDeclareVariables",
  );
  assert.equal(collisionHatDeclarations.length, 1);
  assert.deepEqual(
    new Set(
      Array.from(
        collisionHatDeclarations[0]?.getElementsByTagName("l") ?? [],
      ).map((literal) => literal.textContent),
    ),
    new Set(["assigned", "index"]),
  );

  const collisionDefinitionXml = Array.from(
    collisionDoc.getElementsByTagName("block-definition"),
  ).find((definition) =>
    definition.getAttribute("s")?.startsWith("collide ") ?? false
  );
  assert.ok(collisionDefinitionXml);
  const collisionDefinitionScript =
    collisionDefinitionXml.getElementsByTagName("script").item(0);
  assert.ok(collisionDefinitionScript);
  const collisionDefinitionDeclarations = Array.from(
    collisionDefinitionScript.getElementsByTagName("block"),
  ).filter(
    (block) => block.getAttribute("s") === "doDeclareVariables",
  );
  assert.equal(collisionDefinitionDeclarations.length, 0);

  const setSayXml = await compileAccessibleScriptToXml(setSaySource);
  const setSayDoc = new DOMParser().parseFromString(setSayXml, "text/xml");
  const setSayDeclaration = Array.from(
    setSayDoc.getElementsByTagName("block"),
  ).find((block) => block.getAttribute("s") === "doDeclareVariables");
  assert.ok(setSayDeclaration);
  assert.deepEqual(
    Array.from(setSayDeclaration.getElementsByTagName("l")).map(
      (literal) => literal.textContent,
    ),
    ["answer"],
  );
  const setSaySetBlock = Array.from(
    setSayDoc.getElementsByTagName("block"),
  ).find((block) => block.getAttribute("s") === "doSetVar");
  assert.ok(setSaySetBlock);
  assert.equal(
    setSaySetBlock.getElementsByTagName("l").item(0)?.textContent,
    "answer",
  );
  assert.equal(
    setSaySetBlock.getElementsByTagName("l").item(1)?.textContent,
    "42",
  );
  const setSaySayBlock = Array.from(
    setSayDoc.getElementsByTagName("block"),
  ).find((block) => block.getAttribute("s") === "bubble");
  assert.ok(setSaySayBlock);
  assert.equal(
    setSaySayBlock.getElementsByTagName("block").item(0)?.getAttribute("var"),
    "answer",
  );
  await gateGeneratedXml(setSayXml, "tp-asv-1.xml");

  const hatLoopXml = await compileAccessibleScriptToXml(hatLoopSource);
  const hatLoopDoc = new DOMParser().parseFromString(hatLoopXml, "text/xml");
  const hatLoopDeclaration = Array.from(
    hatLoopDoc.getElementsByTagName("block"),
  ).find((block) => block.getAttribute("s") === "doDeclareVariables");
  assert.ok(hatLoopDeclaration);
  assert.deepEqual(
    new Set(
      Array.from(hatLoopDeclaration.getElementsByTagName("l")).map(
        (literal) => literal.textContent,
      ),
    ),
    new Set(["limit", "index"]),
  );
  const hatLoopSetBlock = Array.from(
    hatLoopDoc.getElementsByTagName("block"),
  ).find((block) => block.getAttribute("s") === "doSetVar");
  assert.ok(hatLoopSetBlock);
  assert.equal(
    hatLoopSetBlock.getElementsByTagName("l").item(0)?.textContent,
    "limit",
  );
  const hatLoopForBlock = Array.from(
    hatLoopDoc.getElementsByTagName("block"),
  ).find((block) => block.getAttribute("s") === "doFor");
  assert.ok(hatLoopForBlock);
  assert.equal(
    hatLoopForBlock.getElementsByTagName("block").item(0)?.getAttribute("var"),
    "limit",
  );
  const hatLoopSayBlock = Array.from(
    hatLoopForBlock.getElementsByTagName("block"),
  ).find((block) => block.getAttribute("s") === "bubble");
  assert.ok(hatLoopSayBlock);
  assert.equal(
    hatLoopSayBlock.getElementsByTagName("block").item(0)?.getAttribute("var"),
    "index",
  );
  await gateGeneratedXml(hatLoopXml, "tp-asv-2.xml");

  const variableRepeatXml = await compileAccessibleScriptToXml(
    variableRepeatSource,
  );
  const variableRepeatDoc = new DOMParser().parseFromString(
    variableRepeatXml,
    "text/xml",
  );
  const variableRepeatDeclaration = Array.from(
    variableRepeatDoc.getElementsByTagName("block"),
  ).find((block) => block.getAttribute("s") === "doDeclareVariables");
  assert.ok(variableRepeatDeclaration);
  assert.deepEqual(
    Array.from(
      variableRepeatDeclaration.getElementsByTagName("l"),
    ).map((literal) => literal.textContent),
    ["count"],
  );
  const variableRepeatBlock = Array.from(
    variableRepeatDoc.getElementsByTagName("block"),
  ).find((block) => block.getAttribute("s") === "doRepeat");
  assert.ok(variableRepeatBlock);
  assert.equal(
    variableRepeatBlock.getElementsByTagName("block").item(0)?.getAttribute("var"),
    "count",
  );
  const variableRepeatScript = variableRepeatBlock.getElementsByTagName("script").item(0);
  assert.ok(variableRepeatScript);
  assert.ok(
    Array.from(variableRepeatScript.getElementsByTagName("block")).some(
      (block) => block.getAttribute("s") === "forward",
    ),
  );
  await gateGeneratedXml(variableRepeatXml, "tp-asv-3.xml");

  const compoundRepeatXml = await compileAccessibleScriptToXml(
    compoundRepeatSource,
  );
  const compoundRepeatDoc = new DOMParser().parseFromString(
    compoundRepeatXml,
    "text/xml",
  );
  const compoundRepeatDeclaration = Array.from(
    compoundRepeatDoc.getElementsByTagName("block"),
  ).find((block) => block.getAttribute("s") === "doDeclareVariables");
  assert.ok(compoundRepeatDeclaration);
  assert.deepEqual(
    Array.from(
      compoundRepeatDeclaration.getElementsByTagName("l"),
    ).map((literal) => literal.textContent),
    ["count"],
  );
  const compoundRepeatBlock = Array.from(
    compoundRepeatDoc.getElementsByTagName("block"),
  ).find((block) => block.getAttribute("s") === "doRepeat");
  assert.ok(compoundRepeatBlock);
  const compoundSumBlock = Array.from(
    compoundRepeatBlock.getElementsByTagName("block"),
  ).find((block) => block.getAttribute("s") === "reportVariadicSum");
  assert.ok(compoundSumBlock);
  assert.equal(
    compoundSumBlock.getElementsByTagName("block").item(0)?.getAttribute("var"),
    "count",
  );
  assert.equal(
    compoundSumBlock.getElementsByTagName("l").item(0)?.textContent,
    "1",
  );
  const compoundRepeatScript = compoundRepeatBlock.getElementsByTagName("script").item(0);
  assert.ok(compoundRepeatScript);
  assert.ok(
    Array.from(compoundRepeatScript.getElementsByTagName("block")).some(
      (block) => block.getAttribute("s") === "forward",
    ),
  );
  await gateGeneratedXml(compoundRepeatXml, "tp-asv-4.xml");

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
