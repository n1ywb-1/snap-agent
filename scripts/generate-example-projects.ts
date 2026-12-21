#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import { compileAccessibleScriptToXml } from "./accessible-script-to-xml.ts";

interface ExampleMetadata {
  source: string;
  output: string;
  name: string;
  notes: string;
}

interface ExampleManifest {
  examples: ExampleMetadata[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseManifest(source: string): ExampleManifest {
  const parsed: unknown = JSON.parse(source);
  if (!isRecord(parsed) || !Array.isArray(parsed.examples)) {
    throw new Error("Example metadata must contain an examples array.");
  }
  const examples = parsed.examples.map((value, index) => {
    if (
      !isRecord(value)
      || typeof value.source !== "string"
      || typeof value.output !== "string"
      || typeof value.name !== "string"
      || typeof value.notes !== "string"
    ) {
      throw new Error(`Invalid example metadata at index ${index}.`);
    }
    return {
      source: value.source,
      output: value.output,
      name: value.name,
      notes: value.notes,
    };
  });
  return { examples };
}

const examplesDirectory = new URL("../examples/", import.meta.url);
const metadataPath = new URL("project-metadata.json", examplesDirectory);
const manifest = parseManifest(await readFile(metadataPath, "utf8"));

for (const example of manifest.examples) {
  const source = await readFile(
    new URL(example.source, examplesDirectory),
    "utf8",
  );
  const xml = await compileAccessibleScriptToXml(
    source,
    example.name,
    example.notes,
  );
  await writeFile(
    new URL(example.output, examplesDirectory),
    `${xml}\n`,
    "utf8",
  );
  process.stdout.write(`Wrote ${example.output}\n`);
}
