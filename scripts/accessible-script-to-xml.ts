#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { DOMParser, XMLSerializer } from "@xmldom/xmldom";
import peggy from "peggy";

type XmlDocument = ReturnType<DOMParser["parseFromString"]>;
type XmlElement = ReturnType<XmlDocument["createElement"]>;

interface NumberNode {
  kind: "number";
  value: number;
}

interface VariableNode {
  kind: "variable";
  name: string;
  explicit: boolean;
}

interface BinaryNode {
  kind: "binary";
  operator: string;
  left: ExpressionNode;
  right: ExpressionNode;
}

interface AngleNode {
  kind: "angle";
  amount: NumberNode | number;
  unit: "turn" | "degrees";
}

type ExpressionNode = NumberNode | VariableNode | BinaryNode;

interface MoveNode {
  kind: "move";
  distance: ExpressionNode;
}

interface TurnNode {
  kind: "turn";
  direction: "right" | "left";
  angle: AngleNode;
}

interface PenNode {
  kind: "pen";
  state: "down" | "up";
}

interface RepeatNode {
  kind: "repeat";
  count: ExpressionNode;
  body: StatementNode[];
}

type StatementNode = MoveNode | TurnNode | PenNode | RepeatNode;

interface HatScriptNode {
  kind: "hatScript";
  event: { kind: "greenFlag" };
  body: StatementNode[];
}

type ProgramNode = HatScriptNode;

const grammarUrl = new URL("../grammar/accessible-script.pegjs", import.meta.url);
const templateUrl = new URL("../template.xml", import.meta.url);
const grammarSource = await readFile(grammarUrl, "utf8");
const parser = peggy.generate(grammarSource);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function requireKind<T extends string>(
  value: unknown,
  kind: T,
  description: string
): asserts value is Record<string, unknown> & { kind: T } {
  if (!isRecord(value) || value.kind !== kind) {
    throw new Error(`Unsupported ${description}; expected "${kind}".`);
  }
}

export function parseAccessibleScript(source: string): ProgramNode[] {
  const parsed: unknown = parser.parse(source);
  if (!Array.isArray(parsed)) {
    throw new Error("Accessible Script View parser did not return a program.");
  }
  return parsed as ProgramNode[];
}

function requireNumber(expression: ExpressionNode, context: string): number {
  requireKind(expression, "number", context);
  return expression.value;
}

function angleInDegrees(angle: AngleNode): number {
  if (angle.unit === "turn") {
    if (typeof angle.amount !== "number") {
      throw new Error("Turn fractions must be numeric in the v0.1 XML proof.");
    }
    return angle.amount * 360;
  }
  return requireNumber(angle.amount as ExpressionNode, "degree angle");
}

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) {
    throw new Error(`Cannot serialize non-finite Snap! value "${value}".`);
  }
  return String(value);
}

function appendLiteral(doc: XmlDocument, parent: XmlElement, value: string): void {
  const literal = doc.createElement("l");
  literal.appendChild(doc.createTextNode(value));
  parent.appendChild(literal);
}

function appendStatementBlock(
  doc: XmlDocument,
  parent: XmlElement,
  statement: StatementNode
): void {
  const block = doc.createElement("block");

  switch (statement.kind) {
    case "move":
      block.setAttribute("s", "forward");
      appendLiteral(
        doc,
        block,
        formatNumber(requireNumber(statement.distance, "move distance"))
      );
      break;
    case "turn": {
      block.setAttribute("s", statement.direction === "right" ? "turn" : "turnLeft");
      appendLiteral(doc, block, formatNumber(angleInDegrees(statement.angle)));
      break;
    }
    case "pen":
      block.setAttribute("s", statement.state);
      break;
    case "repeat": {
      block.setAttribute("s", "doRepeat");
      appendLiteral(
        doc,
        block,
        formatNumber(requireNumber(statement.count, "repeat count"))
      );
      const nestedScript = doc.createElement("script");
      for (const child of statement.body) {
        appendStatementBlock(doc, nestedScript, child);
      }
      block.appendChild(nestedScript);
      break;
    }
    default: {
      const exhaustive: never = statement;
      throw new Error(`Unsupported statement: ${String(exhaustive)}`);
    }
  }

  parent.appendChild(block);
}

function requireElement(root: XmlElement | null, tagName: string): XmlElement {
  if (!root) {
    throw new Error(`Missing ${tagName} element in Snap! template.`);
  }
  return root;
}

function appendHatScript(
  doc: XmlDocument,
  scripts: XmlElement,
  hat: HatScriptNode
): void {
  if (hat.event.kind !== "greenFlag") {
    throw new Error(`Unsupported event "${hat.event.kind}" in the v0.1 XML proof.`);
  }

  const script = doc.createElement("script");
  script.setAttribute("x", "30");
  script.setAttribute("y", "24");

  const receiveGo = doc.createElement("block");
  receiveGo.setAttribute("s", "receiveGo");
  script.appendChild(receiveGo);

  for (const statement of hat.body) {
    appendStatementBlock(doc, script, statement);
  }
  scripts.appendChild(script);
}

export async function compileAccessibleScriptToXml(
  source: string,
  projectName = "Accessible Script Proof"
): Promise<string> {
  const program = parseAccessibleScript(source);
  if (program.length === 0) {
    throw new Error("The XML proof requires at least one green-flag script.");
  }

  const template = await readFile(templateUrl, "utf8");
  const parseErrors: string[] = [];
  const doc = new DOMParser({
    onError: (level, message) => {
      if (level === "error" || level === "fatalError") {
        parseErrors.push(message);
      }
    },
  }).parseFromString(template, "text/xml");

  if (parseErrors.length > 0) {
    throw new Error(`Failed to parse Snap! template: ${parseErrors.join("; ")}`);
  }

  const project = requireElement(doc.documentElement, "project");
  project.setAttribute("name", projectName);

  const sprite = requireElement(
    doc.getElementsByTagName("sprite").item(0),
    "sprite"
  );
  const scripts = requireElement(
    sprite.getElementsByTagName("scripts").item(0),
    "sprite scripts"
  );

  while (scripts.firstChild) {
    scripts.removeChild(scripts.firstChild);
  }

  for (const topLevel of program) {
    requireKind(topLevel, "hatScript", "top-level item");
    appendHatScript(doc, scripts, topLevel as HatScriptNode);
  }

  return new XMLSerializer().serializeToString(doc);
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function main(argv: string[]): Promise<void> {
  let inputPath: string | null = null;
  let outputPath: string | null = null;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--out") {
      const next = argv[index + 1];
      if (next === undefined || next.startsWith("-")) {
        throw new Error("--out requires a file path.");
      }
      outputPath = next;
      index += 1;
    } else if (arg && !arg.startsWith("-") && inputPath === null) {
      inputPath = arg;
    } else {
      throw new Error(`Unknown or incomplete argument: ${arg ?? ""}`);
    }
  }

  const source = inputPath
    ? await readFile(inputPath, "utf8")
    : await readStdin();
  const xml = await compileAccessibleScriptToXml(source);

  if (outputPath) {
    await writeFile(outputPath, `${xml}\n`, "utf8");
  } else {
    process.stdout.write(`${xml}\n`);
  }
}

if (
  process.argv[1] !== undefined
  && import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  try {
    await main(process.argv.slice(2));
  } catch (error: unknown) {
    process.stderr.write(`${(error as Error).message}\n`);
    process.exitCode = 1;
  }
}
