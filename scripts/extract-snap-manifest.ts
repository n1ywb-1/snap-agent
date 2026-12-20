#!/usr/bin/env node
import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import { DOMParser } from "@xmldom/xmldom";

export type SelectorScope = "sprite" | "stage" | "both";
export type SelectorKind = "command" | "reporter" | "predicate" | "hat";
export type SlotKind = "value" | "bool" | "script" | "ring" | "any";

export interface SelectorMeta {
  scope: SelectorScope;
  kind: SelectorKind;
  minInputs: number;
  maxInputs: number;
  slots: readonly SlotKind[];
  sources?: {
    fromJs: boolean;
    xmlOccurrences: number;
  };
}

export interface SnapManifest {
  snapVersion: string;
  generatedFrom: string[];
  xmlFilesScanned: number;
  selectors: Record<string, SelectorMeta>;
}

interface ExtractorOptions {
  snapVersion: string;
  outPath: string;
  inputs: string[];
  includeProvenance: boolean;
}

interface XmlNodeLike {
  nodeType: number;
}

interface XmlElementLike extends XmlNodeLike {
  tagName: string;
  childNodes: ArrayLike<XmlNodeLike>;
  getAttribute(name: string): string | null;
  getElementsByTagName(name: string): ArrayLike<XmlElementLike>;
}

interface SelectorObservation {
  fromJs: boolean;
  scopes: Set<"sprite" | "stage">;
  xmlOccurrences: number;
  minInputs: number | null;
  maxInputs: number | null;
}

const SELECTOR_PATTERNS: readonly RegExp[] = [
  /\bselector\s*:\s*["']([A-Za-z0-9_]+)["']/g,
  /\bthis\.selector\s*=\s*["']([A-Za-z0-9_]+)["']/g,
  /\bselectors?\s*\[\s*["']([A-Za-z0-9_]+)["']\s*\]/g,
];

function inferKind(selector: string): SelectorKind {
  if (selector.startsWith("receive") || selector.startsWith("when")) {
    return "hat";
  }
  if (
    selector.startsWith("reportIs") ||
    selector.startsWith("reportNot") ||
    selector.startsWith("reportAnd") ||
    selector.startsWith("reportOr") ||
    selector.startsWith("reportLessThan") ||
    selector.startsWith("reportGreaterThan") ||
    selector.startsWith("reportEquals") ||
    selector.startsWith("reportVariadicLessThan") ||
    selector.startsWith("reportVariadicGreaterThan") ||
    selector.startsWith("reportVariadicEquals") ||
    selector.startsWith("reportVariadicAnd") ||
    selector.startsWith("reportVariadicOr") ||
    selector.includes("?")
  ) {
    return "predicate";
  }
  if (selector.startsWith("report")) {
    return "reporter";
  }
  return "command";
}

function inferScope(selector: string, scopes: Set<"sprite" | "stage">): SelectorScope {
  if (scopes.size === 1) {
    return scopes.has("stage") ? "stage" : "sprite";
  }
  const spriteOnlyPrefixes = [
    "forward",
    "turn",
    "turnLeft",
    "gotoXY",
    "setXPosition",
    "setYPosition",
    "changeXPosition",
    "changeYPosition",
    "setHeading",
    "turnAwayFromEdge",
    "bounceOffEdge",
    "setScale",
    "changeScale",
    "goToLayer",
    "goBack",
    "show",
    "hide",
    "clear",
    "down",
    "up",
  ];
  if (spriteOnlyPrefixes.some((prefix) => selector.startsWith(prefix))) {
    return "sprite";
  }
  return "both";
}

function parseArgs(argv: string[]): ExtractorOptions {
  let snapVersion = "10.x";
  let outPath = "snap-manifest.json";
  let includeProvenance = false;
  const inputs: string[] = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg) continue;
    if (arg === "--version") {
      snapVersion = argv[++i] ?? "10.x";
    } else if (arg === "--out") {
      outPath = argv[++i] ?? "snap-manifest.json";
    } else if (arg === "--provenance") {
      includeProvenance = true;
    } else if (arg === "--") {
      continue;
    } else if (!arg.startsWith("-")) {
      inputs.push(arg);
    } else {
      throw new Error(`Unknown or incomplete argument: ${arg}`);
    }
  }

  if (inputs.length === 0) {
    throw new Error(
      "Usage: extract-snap-manifest [--version 10.x] [--out snap-manifest.json] [--provenance] <Snap/*.js | examples/*.xml | dir>..."
    );
  }

  return { snapVersion, outPath, inputs, includeProvenance };
}

async function expandInputs(inputs: string[]): Promise<string[]> {
  const files: string[] = [];

  async function walk(entry: string): Promise<void> {
    const fullPath = resolve(entry);
    const info = await stat(fullPath);
    if (info.isDirectory()) {
      const entries = await readdir(fullPath);
      for (const name of entries) {
        await walk(join(fullPath, name));
      }
      return;
    }
    const ext = extname(fullPath).toLowerCase();
    if (ext === ".js" || ext === ".xml") {
      files.push(fullPath);
    }
  }

  for (const input of inputs) {
    await walk(input);
  }

  return [...new Set(files)].sort((a, b) => a.localeCompare(b));
}

function getOrCreateObservation(
  table: Map<string, SelectorObservation>,
  selector: string
): SelectorObservation {
  let obs = table.get(selector);
  if (!obs) {
    obs = {
      fromJs: false,
      scopes: new Set(),
      xmlOccurrences: 0,
      minInputs: null,
      maxInputs: null,
    };
    table.set(selector, obs);
  }
  return obs;
}

function extractFromJs(source: string, table: Map<string, SelectorObservation>): void {
  for (const pattern of SELECTOR_PATTERNS) {
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null = pattern.exec(source);
    while (match !== null) {
      const selector = match[1];
      if (selector && selector.length >= 2) {
        getOrCreateObservation(table, selector).fromJs = true;
      }
      match = pattern.exec(source);
    }
  }
}

function elementChildren(el: XmlElementLike): XmlElementLike[] {
  const out: XmlElementLike[] = [];
  for (let i = 0; i < el.childNodes.length; i += 1) {
    const node = el.childNodes[i];
    if (node && node.nodeType === 1 && "tagName" in node) {
      out.push(node as unknown as XmlElementLike);
    }
  }
  return out;
}

function extractFromXml(
  xmlContent: string,
  filePath: string,
  table: Map<string, SelectorObservation>
): void {
  const parserErrors: string[] = [];
  const doc = new DOMParser({
    onError: (level: string, msg: string) => {
      if (level === "error" || level === "fatalError") {
        parserErrors.push(msg);
      }
    },
  }).parseFromString(xmlContent, "text/xml") as unknown as {
    documentElement: XmlElementLike | null;
  };

  if (parserErrors.length > 0 || !doc.documentElement) {
    process.stderr.write(`Warning: skipping malformed XML ${filePath}: ${parserErrors.join("; ")}\n`);
    return;
  }

  function visit(el: XmlElementLike, currentScope: "sprite" | "stage" | null): void {
    const nextScope: "sprite" | "stage" | null =
      el.tagName === "stage" ? "stage" : el.tagName === "sprite" ? "sprite" : currentScope;

    if (el.tagName === "block") {
      const selector = el.getAttribute("s");
      if (selector) {
        const obs = getOrCreateObservation(table, selector);
        obs.xmlOccurrences += 1;
        if (nextScope) obs.scopes.add(nextScope);

        const inputCount = elementChildren(el).length;
        obs.minInputs = obs.minInputs === null ? inputCount : Math.min(obs.minInputs, inputCount);
        obs.maxInputs = obs.maxInputs === null ? inputCount : Math.max(obs.maxInputs, inputCount);
      }
    }

    for (const child of elementChildren(el)) {
      visit(child, nextScope);
    }
  }

  visit(doc.documentElement, null);
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  const files = await expandInputs(opts.inputs);
  if (files.length === 0) {
    throw new Error("No .js or .xml files found in the provided paths.");
  }

  const table = new Map<string, SelectorObservation>();
  let xmlFilesScanned = 0;

  for (const filePath of files) {
    const content = await readFile(filePath, "utf8");
    if (filePath.toLowerCase().endsWith(".js")) {
      extractFromJs(content, table);
    } else if (filePath.toLowerCase().endsWith(".xml")) {
      xmlFilesScanned += 1;
      extractFromXml(content, filePath, table);
    }
  }

  const sortedSelectors = [...table.keys()].sort((a, b) => a.localeCompare(b));
  const selectors: Record<string, SelectorMeta> = {};

  for (const selector of sortedSelectors) {
    const obs = table.get(selector)!;
    const meta: SelectorMeta = {
      scope: inferScope(selector, obs.scopes),
      kind: inferKind(selector),
      minInputs: obs.minInputs ?? 0,
      maxInputs: Math.max(obs.maxInputs ?? 16, 16),
      slots: [],
    };
    if (opts.includeProvenance) {
      meta.sources = {
        fromJs: obs.fromJs,
        xmlOccurrences: obs.xmlOccurrences,
      };
    }
    selectors[selector] = meta;
  }

  const manifest: SnapManifest = {
    snapVersion: opts.snapVersion,
    generatedFrom: files,
    xmlFilesScanned,
    selectors,
  };

  await writeFile(opts.outPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  process.stdout.write(
    `Wrote ${sortedSelectors.length} selectors (${xmlFilesScanned} XML files scanned) to ${opts.outPath}\n`
  );
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});