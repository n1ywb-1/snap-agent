#!/usr/bin/env node

// # File input
// npx tsx snap-gate.ts --schema snap.rnc --manifest snap-10.manifest.json project.xml

// # Stdin pipe (agent output -> gate)
// emit-snap-xml | npx tsx snap-gate.ts --schema snap.rnc --json -

// # Treat semantic warnings (like orphan reporter stacks) as failures
// npx tsx snap-gate.ts --schema snap.rnc --strict-warnings project.xml

import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { DOMParser } from "@xmldom/xmldom";

const execFileAsync = promisify(execFile);

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type DiagnosticSeverity = "error" | "warning";
export type SelectorScope = "sprite" | "stage" | "both";
export type SelectorKind = "command" | "reporter" | "predicate" | "hat";
export type SlotKind = "value" | "bool" | "script" | "ring" | "any";

export interface SelectorMeta {
  scope: SelectorScope;
  kind: SelectorKind;
  minInputs: number;
  maxInputs: number;
  slots: readonly SlotKind[];
}

export interface SnapManifest {
  snapVersion: string;
  selectors: Record<string, SelectorMeta>;
}

export interface JingDiagnostic {
  file: string;
  line: number;
  column: number;
  rawMessage: string;
  mechanicalHint: string;
  snippet?: string;
}

export interface JingGateResult {
  ok: boolean;
  exitCode: number;
  diagnostics: JingDiagnostic[];
  rawStderr: string;
}

export type SemanticCode =
  | "EMPTY_DOC"
  | "ORPHAN_REPORTER_STACK"
  | "UNRESOLVED_CUSTOM_BLOCK"
  | "UNKNOWN_SELECTOR"
  | "INVALID_SCOPE"
  | "REPORTER_AS_STATEMENT"
  | "COMMAND_IN_BOOL_SLOT"
  | "UNDECLARED_VARIABLE"
  | "INPUT_ARITY_MISMATCH"
  | "UNEXPECTED_SCRIPT_SLOT"
  | "INVALID_BOOL_LITERAL"
  | "NON_BOOL_IN_PREDICATE"
  | "MISSING_BLOCK_SPEC"
  | "DUPLICATE_BLOCK_DEF"
  | "DANGLING_MEDIA_REF"
  | "REPEATED_REF_ID";

export interface SemanticDiagnostic {
  severity: DiagnosticSeverity;
  code: SemanticCode;
  path: string;
  message: string;
}

export interface SemanticValidationResult {
  ok: boolean;
  diagnostics: SemanticDiagnostic[];
}

interface XmlNodeLike {
  nodeType: number;
  textContent?: string | null;
}

interface XmlElementLike extends XmlNodeLike {
  tagName: string;
  childNodes: ArrayLike<XmlNodeLike>;
  getAttribute(name: string): string | null;
  getElementsByTagName(name: string): ArrayLike<XmlElementLike>;
}

interface XmlDocumentLike {
  documentElement: XmlElementLike | null;
}

interface CliOptions {
  schemaPath: string;
  xmlPath: string | null; // null => read stdin
  manifestPath: string | null;
  jingBin: string;
  json: boolean;
  strictWarnings: boolean;
}

// ---------------------------------------------------------------------------
// Default Manifest (replace with a pinned export from jmoenig/Snap in CI)
// ---------------------------------------------------------------------------

const DEFAULT_MANIFEST: SnapManifest = {
  snapVersion: "10.x",
  selectors: {
    forward: { scope: "sprite", kind: "command", minInputs: 1, maxInputs: 1, slots: ["value"] },
    turn: { scope: "sprite", kind: "command", minInputs: 1, maxInputs: 1, slots: ["value"] },
    turnLeft: { scope: "sprite", kind: "command", minInputs: 1, maxInputs: 1, slots: ["value"] },
    doIf: { scope: "both", kind: "command", minInputs: 2, maxInputs: 2, slots: ["bool", "script"] },
    doIfElse: {
      scope: "both",
      kind: "command",
      minInputs: 3,
      maxInputs: 3,
      slots: ["bool", "script", "script"],
    },
    doForever: { scope: "both", kind: "command", minInputs: 1, maxInputs: 1, slots: ["script"] },
    reportSum: { scope: "both", kind: "reporter", minInputs: 2, maxInputs: 2, slots: ["value", "value"] },
    reportLessThan: {
      scope: "both",
      kind: "predicate",
      minInputs: 2,
      maxInputs: 2,
      slots: ["value", "value"],
    },
    receiveGo: { scope: "both", kind: "hat", minInputs: 0, maxInputs: 0, slots: [] },
  },
};

// ---------------------------------------------------------------------------
// Syntactic Gate (jing -c)
// ---------------------------------------------------------------------------

const JING_LINE_RE = /^(.+?):(\d+):(\d+):\s*(?:error:\s*)?(.+)$/;

function inferMechanicalHint(rawMessage: string): string {
  const msg = rawMessage.toLowerCase();
  if (msg.includes("unfinished content model")) {
    return "A required child element or closing tag is missing, or required children are out of order.";
  }
  if (msg.includes("did not allow element")) {
    return "Check the parent container's allowed child order in the .rnc schema.";
  }
  if (msg.includes("attribute") && msg.includes("not allowed")) {
    return "Remove the unrecognized attribute or add it to the schema.";
  }
  if (msg.includes("required attributes missing")) {
    return "Populate all mandatory attributes on this element.";
  }
  if (msg.includes("datatype") || msg.includes("value of attribute") || msg.includes("bad value")) {
    return "Check primitive formatting (true/false, decimals, RGB/RGBA tuples, or base64 data: URIs).";
  }
  return "Fix the XML structure or schema constraint at this location.";
}

function extractSnippet(xmlText: string, line: number, radius = 2): string | undefined {
  const lines = xmlText.split(/\r?\n/);
  if (line < 1 || line > lines.length) return undefined;
  const start = Math.max(0, line - 1 - radius);
  const end = Math.min(lines.length, line + radius);
  return lines
    .slice(start, end)
    .map((content, idx) => {
      const lineNo = start + idx + 1;
      const marker = lineNo === line ? ">" : " ";
      return `${marker} ${String(lineNo).padStart(4, " ")} | ${content}`;
    })
    .join("\n");
}

function parseJingOutput(stderr: string, stdout: string, xmlText: string): JingDiagnostic[] {
  const lines = `${stderr}\n${stdout}`
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const diagnostics: JingDiagnostic[] = [];
  for (const line of lines) {
    const match = JING_LINE_RE.exec(line);
    if (!match) continue;
    const [, file, lineStr, colStr, rawMessage] = match;
    const lineNum = Number.parseInt(lineStr ?? "0", 10);
    const snippet = extractSnippet(xmlText, lineNum);
    const diag: JingDiagnostic = {
      file: file ?? "<unknown>",
      line: lineNum,
      column: Number.parseInt(colStr ?? "0", 10),
      rawMessage: rawMessage ?? line,
      mechanicalHint: inferMechanicalHint(rawMessage ?? line),
    };
    if (snippet !== undefined) {
      diag.snippet = snippet;
    }
    diagnostics.push(diag);
  }
  return diagnostics;
}

async function runJingGate(
  schemaPath: string,
  xmlText: string,
  xmlPath: string | null,
  jingBin: string
): Promise<JingGateResult> {
  let tempDir: string | null = null;
  let targetPath = xmlPath;

  try {
    if (!targetPath) {
      tempDir = await mkdtemp(join(tmpdir(), "snap-gate-"));
      targetPath = join(tempDir, "input.xml");
      await writeFile(targetPath, xmlText, "utf8");
    }

    await execFileAsync(jingBin, ["-c", schemaPath, targetPath], {
      timeout: 15_000,
      maxBuffer: 4 * 1024 * 1024,
    });

    return { ok: true, exitCode: 0, diagnostics: [], rawStderr: "" };
  } catch (err: unknown) {
    const e = err as { code?: number | string; stdout?: string; stderr?: string; message?: string };
    const stdout = typeof e.stdout === "string" ? e.stdout : "";
    const stderr =
      typeof e.stderr === "string" ? e.stderr : typeof e.message === "string" ? e.message : "";
    const exitCode = typeof e.code === "number" ? e.code : 1;
    const diagnostics = parseJingOutput(stderr, stdout, xmlText);

    // If jing itself failed to launch (e.g. ENOENT), surface as runtime error via exitCode -1
    if (e.code === "ENOENT") {
      return {
        ok: false,
        exitCode: -1,
        diagnostics: [],
        rawStderr: `Failed to execute "${jingBin}": binary not found in PATH.`,
      };
    }

    return { ok: false, exitCode, diagnostics, rawStderr: stderr.trim() };
  } finally {
    if (tempDir) {
      await rm(tempDir, { recursive: true, force: true }).catch(() => undefined);
    }
  }
}

// ---------------------------------------------------------------------------
// Semantic Gate
// ---------------------------------------------------------------------------

function elementChildren(el: XmlElementLike): XmlElementLike[] {
  const out: XmlElementLike[] = [];
  for (let i = 0; i < el.childNodes.length; i += 1) {
    const n = el.childNodes[i];
    if (n && n.nodeType === 1 && "tagName" in n) {
      out.push(n as unknown as XmlElementLike);
    }
  }
  return out;
}

function toElementArray(col: ArrayLike<XmlElementLike>): XmlElementLike[] {
  const out: XmlElementLike[] = [];
  for (let i = 0; i < col.length; i += 1) {
    const item = col[i];
    if (item) out.push(item);
  }
  return out;
}

function validateSnapSemantics(doc: XmlDocumentLike, manifest: SnapManifest): SemanticValidationResult {
  const diagnostics: SemanticDiagnostic[] = [];
  const pushDiag = (
    severity: DiagnosticSeverity,
    code: SemanticCode,
    path: string,
    message: string
  ): void => {
    diagnostics.push({ severity, code, path, message });
  };

  const root = doc.documentElement;
  if (!root) {
    pushDiag("error", "EMPTY_DOC", "/", "Missing XML root element.");
    return { ok: false, diagnostics };
  }

  const mediaIds = new Set<string>();
  for (const tag of ["costume", "sound"] as const) {
    for (const el of toElementArray(root.getElementsByTagName(tag))) {
      const id = el.getAttribute("mediaID") ?? el.getAttribute("id");
      if (id) mediaIds.add(id);
    }
  }

  const collectVars = (scopeEl: XmlElementLike, out: Set<string>): void => {
    const container = elementChildren(scopeEl).find((c) => c.tagName === "variables");
    if (!container) return;
    for (const v of elementChildren(container)) {
      const name = v.getAttribute("name");
      if (v.tagName === "variable" && name) out.add(name);
    }
  };

  const collectBlocks = (scopeEl: XmlElementLike, out: Set<string>): void => {
    const container = elementChildren(scopeEl).find((c) => c.tagName === "blocks");
    if (!container) return;
    for (const def of elementChildren(container)) {
      const spec = def.getAttribute("s");
      if (def.tagName === "block-definition" && spec) {
        out.add(spec.replace(/%'[^']*'/g, "%s"));
      }
    }
  };

  const globalVars = new Set<string>();
  const globalBlocks = new Set<string>();
  collectVars(root, globalVars);
  collectBlocks(root, globalBlocks);
  for (const scene of toElementArray(root.getElementsByTagName("scene"))) {
    collectVars(scene, globalVars);
    collectBlocks(scene, globalBlocks);
  }

  const validateInput = (
    inp: XmlElementLike,
    scope: "stage" | "sprite",
    vars: Set<string>,
    customBlocks: Set<string>,
    path: string,
    slotType: SlotKind
  ): void => {
    if (inp.tagName === "script") {
      if (slotType !== "script" && slotType !== "any") {
        pushDiag(
          "error",
          "UNEXPECTED_SCRIPT_SLOT",
          path,
          `Nested <script> provided where slot expects "${slotType}".`
        );
      }
      elementChildren(inp).forEach((child, i) =>
        validateBlock(child, scope, vars, customBlocks, `${path}/${child.tagName}[${i}]`, "statement")
      );
      return;
    }
    if (inp.tagName === "block" || inp.tagName === "custom-block") {
      validateBlock(
        inp,
        scope,
        vars,
        customBlocks,
        path,
        slotType === "bool" ? "bool" : "expression"
      );
      return;
    }
    if (inp.tagName === "l") {
      const bools = toElementArray(inp.getElementsByTagName("bool"));
      for (const b of bools) {
        const txt = (b.textContent ?? "").trim();
        if (txt !== "true" && txt !== "false") {
          pushDiag("error", "INVALID_BOOL_LITERAL", path, `Invalid <bool> value "${txt}".`);
        }
      }
      if (slotType === "bool" && bools.length === 0 && (inp.textContent ?? "").trim() !== "") {
        pushDiag(
          "warning",
          "NON_BOOL_IN_PREDICATE",
          path,
          "Literal <l> passed into boolean slot."
        );
      }
      return;
    }
    if (inp.tagName === "list") {
      elementChildren(inp).forEach((child, i) => {
        if (child.tagName === "item") {
          elementChildren(child).forEach((itemChild, j) =>
            validateInput(itemChild, scope, vars, customBlocks, `${path}/list[${i}]/item[${j}]`, "any")
          );
          return;
        }
        if (child.tagName === "block" && !(child.getAttribute("s") ?? "").trim()) {
          return;
        }
        validateInput(child, scope, vars, customBlocks, `${path}/list[${i}]`, "any");
      });
    }
  };

  const validateBlock = (
    el: XmlElementLike,
    scope: "stage" | "sprite",
    vars: Set<string>,
    customBlocks: Set<string>,
    path: string,
    expectedPos: "statement" | "bool" | "expression"
  ): void => {
    if (el.tagName === "comment" || el.tagName === "receive") return;

    if (el.tagName === "custom-block") {
      const spec = el.getAttribute("s");
      if (!spec || !customBlocks.has(spec)) {
        pushDiag(
          "error",
          "UNRESOLVED_CUSTOM_BLOCK",
          path,
          `Custom block "${spec ?? ""}" is not defined in scope.`
        );
      }
      elementChildren(el).forEach((inp, i) =>
        validateInput(inp, scope, vars, customBlocks, `${path}/input[${i}]`, "any")
      );
      return;
    }

    if (el.tagName !== "block") return;

    const selector = (el.getAttribute("s") ?? "").trim();
    const varName = el.getAttribute("var");
    if (varName && !vars.has(varName)) {
      pushDiag(
        "error",
        "UNDECLARED_VARIABLE",
        path,
        `References undeclared variable "${varName}".`
      );
    }
    if (!selector) {
      return;
    }
    const meta = selector ? manifest.selectors[selector] : undefined;
    if (!meta) {
      pushDiag(
        "error",
        "UNKNOWN_SELECTOR",
        path,
        `Block selector "${selector ?? ""}" is not in Snap! ${manifest.snapVersion} manifest.`
      );
      return;
    }

    if (meta.scope !== "both" && meta.scope !== scope) {
      pushDiag(
        "error",
        "INVALID_SCOPE",
        path,
        `Selector "${selector}" is for "${meta.scope}", not "${scope}".`
      );
    }
    if (expectedPos === "statement" && meta.kind === "reporter") {
      pushDiag(
        "error",
        "REPORTER_AS_STATEMENT",
        path,
        `Reporter "${selector}" cannot stand alone as a statement.`
      );
    }
    if (expectedPos === "bool" && meta.kind === "command") {
      pushDiag(
        "error",
        "COMMAND_IN_BOOL_SLOT",
        path,
        `Command "${selector}" cannot fill a boolean slot.`
      );
    }

    const inputs = elementChildren(el);
    if (inputs.length < meta.minInputs || inputs.length > meta.maxInputs) {
      pushDiag(
        "error",
        "INPUT_ARITY_MISMATCH",
        path,
        `Selector "${selector}" expects ${meta.minInputs}..${meta.maxInputs} inputs, got ${inputs.length}.`
      );
    }

    inputs.forEach((inp, i) =>
      validateInput(inp, scope, vars, customBlocks, `${path}/input[${i}]`, meta.slots[i] ?? "any")
    );
  };

  const validateBlockDefinition = (
    def: XmlElementLike,
    scope: "stage" | "sprite",
    vars: Set<string>,
    customBlocks: Set<string>,
    basePath: string
  ): void => {
    const spec = def.getAttribute("s") ?? "";
    const inputNames = new Set<string>();
    for (const match of spec.matchAll(/%'([^']+)'/g)) {
      const inputName = match[1];
      if (inputName) inputNames.add(inputName);
    }

    const definitionVars = new Set(vars);
    for (const inputName of inputNames) {
      definitionVars.add(inputName);
    }

    for (const declaration of toElementArray(def.getElementsByTagName("block"))) {
      if (declaration.getAttribute("s") !== "doDeclareVariables") continue;
      for (const literal of toElementArray(declaration.getElementsByTagName("l"))) {
        const variableName = (literal.textContent ?? "").trim();
        if (variableName) definitionVars.add(variableName);
      }
    }

    for (const scriptEl of elementChildren(def).filter((child) => child.tagName === "script")) {
      const items = elementChildren(scriptEl).filter((child) =>
        ["block", "custom-block", "receive", "comment"].includes(child.tagName)
      );
      items.forEach((el, i) =>
        validateBlock(
          el,
          scope,
          definitionVars,
          customBlocks,
          `${basePath}/script[${i}]`,
          "statement"
        )
      );
    }
  };

  const validateOwner = (ownerEl: XmlElementLike, scope: "stage" | "sprite", basePath: string): void => {
    const vars = new Set(globalVars);
    const blocks = new Set(globalBlocks);
    collectVars(ownerEl, vars);
    collectBlocks(ownerEl, blocks);
    toElementArray(ownerEl.getElementsByTagName("block-definition")).forEach((def, i) =>
      validateBlockDefinition(
        def,
        scope,
        vars,
        blocks,
        `${basePath}/blocks/block-definition[${i}]`
      )
    );

    for (const scriptsEl of elementChildren(ownerEl).filter((c) => c.tagName === "scripts")) {
      elementChildren(scriptsEl)
        .filter((c) => c.tagName === "script")
        .forEach((scriptEl, sIdx) => {
          const sPath = `${basePath}/scripts/script[${sIdx}]`;
          const scriptVars = new Set(vars);
          for (const declaration of toElementArray(scriptEl.getElementsByTagName("block"))) {
            if (declaration.getAttribute("s") !== "doDeclareVariables") continue;
            for (const literal of toElementArray(declaration.getElementsByTagName("l"))) {
              const variableName = (literal.textContent ?? "").trim();
              if (variableName) scriptVars.add(variableName);
            }
          }
          const items = elementChildren(scriptEl).filter((c) =>
            ["block", "custom-block", "receive", "comment"].includes(c.tagName)
          );
          const first = items[0];
          if (first && first.tagName === "block") {
            const sel = first.getAttribute("s");
            const meta = sel ? manifest.selectors[sel] : undefined;
            if (meta && (meta.kind === "reporter" || meta.kind === "predicate")) {
              pushDiag(
                "warning",
                "ORPHAN_REPORTER_STACK",
                `${sPath}/block[0]`,
                `Top-level script begins with ${meta.kind} "${sel}".`
              );
            }
          }
          items.forEach((el, bIdx) =>
            validateBlock(el, scope, scriptVars, blocks, `${sPath}/${el.tagName}[${bIdx}]`, "statement")
          );
        });
    }
  };

  const stage = toElementArray(root.getElementsByTagName("stage"))[0];
  if (stage) validateOwner(stage, "stage", "/project/stage");

  toElementArray(root.getElementsByTagName("sprite")).forEach((sprite, idx) => {
    const name = sprite.getAttribute("name") ?? `#${idx}`;
    validateOwner(sprite, "sprite", `/project/sprites/sprite[${name}]`);
  });

  const topBlocks = toElementArray(root.getElementsByTagName("blocks"))[0];
  if (topBlocks) {
    const seen = new Set<string>();
    toElementArray(topBlocks.getElementsByTagName("block-definition")).forEach((def, i) => {
      const spec = def.getAttribute("s");
      if (!spec) {
        pushDiag("error", "MISSING_BLOCK_SPEC", `/project/blocks/block-definition[${i}]`, "Missing s.");
        return;
      }
      if (seen.has(spec)) {
        pushDiag("error", "DUPLICATE_BLOCK_DEF", `/project/blocks/block-definition[${i}]`, `Duplicate "${spec}".`);
      }
      seen.add(spec);
      validateBlockDefinition(
        def,
        "sprite",
        globalVars,
        globalBlocks,
        `/project/blocks/block-definition[${i}]`
      );
    });
  }

  const seenRefs = new Set<string>();
  for (const ref of toElementArray(root.getElementsByTagName("ref"))) {
    const mediaId = ref.getAttribute("mediaID");
    const id = ref.getAttribute("id");
    if (mediaId && !mediaIds.has(mediaId)) {
      pushDiag("error", "DANGLING_MEDIA_REF", "/ref", `Unknown mediaID "${mediaId}".`);
    }
    if (id) {
      if (seenRefs.has(id)) {
        pushDiag("warning", "REPEATED_REF_ID", "/ref", `Repeated ref id "${id}".`);
      }
      seenRefs.add(id);
    }
  }

  const ok = diagnostics.every((d) => d.severity !== "error");
  return { ok, diagnostics };
}

// ---------------------------------------------------------------------------
// CLI Entrypoint
// ---------------------------------------------------------------------------

function parseArgs(argv: string[]): CliOptions {
  let schemaPath = "";
  let xmlPath: string | null = null;
  let positionalInput: "file" | "stdin" | null = null;
  let manifestPath: string | null = null;
  let jingBin = "jing";
  let json = false;
  let strictWarnings = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg) continue;
    if (arg === "--schema") schemaPath = argv[++i] ?? "";
    else if (arg === "--manifest") manifestPath = argv[++i] ?? null;
    else if (arg === "--jing") jingBin = argv[++i] ?? "jing";
    else if (arg === "--json") json = true;
    else if (arg === "--strict-warnings") strictWarnings = true;
    else if (arg === "-") {
      if (positionalInput === "file") {
        throw new Error("Cannot mix file input with stdin '-'");
      }
      if (positionalInput === "stdin") {
        throw new Error("Only one '-' stdin input is allowed");
      }
      positionalInput = "stdin";
    } else if (!arg.startsWith("-")) {
      if (positionalInput === "stdin") {
        throw new Error("Cannot mix file input with stdin '-'");
      }
      if (positionalInput === "file") {
        throw new Error("Only one XML file argument is allowed");
      }
      xmlPath = arg;
      positionalInput = "file";
    }
    else throw new Error(`Unknown or incomplete argument: ${arg}`);
  }

  if (!schemaPath) {
    throw new Error(
      "Usage: snap-gate --schema <snap.rnc> [--manifest <manifest.json>] [--jing <bin>] [--json] [--strict-warnings] [project.xml | -]"
    );
  }

  return { schemaPath, xmlPath, manifestPath, jingBin, json, strictWarnings };
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function main(): Promise<void> {
  let opts: CliOptions;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err: unknown) {
    process.stderr.write(`${(err as Error).message}\n`);
    process.exitCode = 1;
    return;
  }

  let manifest = DEFAULT_MANIFEST;
  if (opts.manifestPath) {
    manifest = JSON.parse(await readFile(opts.manifestPath, "utf8")) as SnapManifest;
  }

  const xmlText = opts.xmlPath
    ? await readFile(opts.xmlPath, "utf8")
    : await readStdin();

  const jingResult = await runJingGate(opts.schemaPath, xmlText, opts.xmlPath, opts.jingBin);
  if (jingResult.exitCode === -1) {
    process.stderr.write(`${jingResult.rawStderr}\n`);
    process.exitCode = 1;
    return;
  }

  let parseError: string | null = null;
  let semanticResult: SemanticValidationResult = { ok: true, diagnostics: [] };

  const parserErrors: string[] = [];
  const doc = new DOMParser({
    onError: (level: string, msg: string) => {
      if (level === "error" || level === "fatalError") {
        parserErrors.push(msg);
      }
    },
  }).parseFromString(xmlText, "text/xml") as unknown as XmlDocumentLike;

  if (parserErrors.length > 0 || !doc.documentElement) {
    parseError = parserErrors.join("; ") || "Failed to parse XML document.";
  } else {
    semanticResult = validateSnapSemantics(doc, manifest);
  }

  const semanticHasWarnings = semanticResult.diagnostics.some((d) => d.severity === "warning");
  const semanticFailed =
    parseError !== null ||
    !semanticResult.ok ||
    (opts.strictWarnings && semanticHasWarnings);
  const syntaxFailed = !jingResult.ok;

  if (opts.json) {
    process.stderr.write(
      `${JSON.stringify({ parseError, jing: jingResult, semantic: semanticResult }, null, 2)}\n`
    );
  } else {
    if (syntaxFailed) {
      process.stderr.write("[SYNTAX/JING FAILURES]\n");
      for (const d of jingResult.diagnostics) {
        process.stderr.write(`  ${d.file}:${d.line}:${d.column} ${d.rawMessage}\n  hint: ${d.mechanicalHint}\n`);
        if (d.snippet) process.stderr.write(`${d.snippet}\n`);
      }
      if (jingResult.diagnostics.length === 0 && jingResult.rawStderr) {
        process.stderr.write(`  ${jingResult.rawStderr}\n`);
      }
    }
    if (parseError) {
      process.stderr.write(`[XML PARSE ERROR]\n  ${parseError}\n`);
    }
    if (semanticResult.diagnostics.length > 0) {
      process.stderr.write("[SEMANTIC DIAGNOSTICS]\n");
      for (const d of semanticResult.diagnostics) {
        process.stderr.write(`  [${d.severity.toUpperCase()}] ${d.code} @ ${d.path}: ${d.message}\n`);
      }
    }
  }

  if (syntaxFailed && semanticFailed) process.exitCode = 4;
  else if (syntaxFailed) process.exitCode = 2;
  else if (semanticFailed) process.exitCode = 3;
  else process.exitCode = 0;
}

void main();