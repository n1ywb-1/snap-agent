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

interface TextNode {
  kind: "text";
  value: string;
}

interface CallNode {
  kind: "call";
  name: string;
  inputs: ExpressionNode[];
}

interface AngleNode {
  kind: "angle";
  amount: NumberNode | number;
  unit: "turn" | "degrees";
}

type ExpressionNode = NumberNode | VariableNode | BinaryNode | TextNode | CallNode;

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

interface SetNode {
  kind: "set";
  name: string;
  value: ExpressionNode;
}

interface ReportNode {
  kind: "report";
  value: ExpressionNode;
}

interface StopNode {
  kind: "stop";
  scope: string | unknown;
}

interface IfBranchNode {
  kind: "ifBranch";
  condition: ExpressionNode;
  body: StatementNode[];
}

interface IfNode {
  kind: "if";
  condition: ExpressionNode;
  thenBody: StatementNode[];
  elseIfs: IfBranchNode[];
  elseBody: StatementNode[];
}

interface ForNode {
  kind: "for";
  variable: string;
  start: ExpressionNode;
  end: ExpressionNode;
  body: StatementNode[];
}

interface SayNode {
  kind: "say";
  value: ExpressionNode;
  duration: ExpressionNode | [];
}

type StatementNode =
  | MoveNode
  | TurnNode
  | PenNode
  | RepeatNode
  | SetNode
  | ReportNode
  | StopNode
  | IfNode
  | ForNode
  | SayNode
  | CallNode;

interface DefinitionNode {
  kind: "definition";
  name: string;
  reporter: boolean;
  inputs: string[];
  body: StatementNode[];
}

interface HatScriptNode {
  kind: "hatScript";
  event: { kind: "greenFlag" };
  body: StatementNode[];
}

type ProgramNode = DefinitionNode | HatScriptNode;

interface CompileContext {
  definitions: Map<string, DefinitionNode>;
  variables: Set<string>;
}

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

function appendOption(doc: XmlDocument, parent: XmlElement, value: string): void {
  const literal = doc.createElement("l");
  const option = doc.createElement("option");
  option.appendChild(doc.createTextNode(value));
  literal.appendChild(option);
  parent.appendChild(literal);
}

function appendList(
  doc: XmlDocument,
  parent: XmlElement,
  items: ExpressionNode[],
  context: CompileContext
): void {
  const list = doc.createElement("list");
  for (const item of items) {
    appendExpression(doc, list, item, context);
  }
  parent.appendChild(list);
}

function definitionSignature(definition: DefinitionNode): string {
  return `${definition.name}${definition.inputs
    .map((input) => ` %'${input}'`)
    .join("")}`;
}

function callSignature(name: string, inputCount: number): string {
  return `${name}${" %s".repeat(inputCount)}`;
}

function appendCustomCall(
  doc: XmlDocument,
  parent: XmlElement,
  call: CallNode,
  context: CompileContext
): void {
  const definition = context.definitions.get(call.name);
  if (!definition || definition.inputs.length !== call.inputs.length) {
    throw new Error(
      `Unsupported custom call "${call.name}" with ${call.inputs.length} inputs.`
    );
  }
  const customBlock = doc.createElement("custom-block");
  customBlock.setAttribute(
    "s",
    callSignature(call.name, call.inputs.length)
  );
  for (const input of call.inputs) {
    appendExpression(doc, customBlock, input, context);
  }
  parent.appendChild(customBlock);
}

function appendVariadicOperator(
  doc: XmlDocument,
  parent: XmlElement,
  selector: string,
  operands: [ExpressionNode, ExpressionNode],
  context: CompileContext
): void {
  const block = doc.createElement("block");
  block.setAttribute("s", selector);
  appendList(doc, block, operands, context);
  parent.appendChild(block);
}

function appendBinaryExpression(
  doc: XmlDocument,
  parent: XmlElement,
  expression: BinaryNode,
  context: CompileContext
): void {
  const operands: [ExpressionNode, ExpressionNode] = [
    expression.left,
    expression.right,
  ];
  const variadicSelectors: Record<string, string> = {
    plus: "reportVariadicSum",
    times: "reportVariadicProduct",
    equals: "reportVariadicEquals",
    "less than": "reportVariadicLessThan",
  };
  const variadicSelector = variadicSelectors[expression.operator];
  if (variadicSelector) {
    appendVariadicOperator(
      doc,
      parent,
      variadicSelector,
      operands,
      context
    );
    return;
  }

  const selectors: Record<string, string> = {
    minus: "reportDifference",
    "divided by": "reportQuotient",
    mod: "reportModulus",
  };
  const selector = selectors[expression.operator];
  if (!selector) {
    throw new Error(`Unsupported binary operator "${expression.operator}".`);
  }
  const block = doc.createElement("block");
  block.setAttribute("s", selector);
  appendExpression(doc, block, expression.left, context);
  appendExpression(doc, block, expression.right, context);
  parent.appendChild(block);
}

function appendExpression(
  doc: XmlDocument,
  parent: XmlElement,
  expression: ExpressionNode,
  context: CompileContext
): void {
  switch (expression.kind) {
    case "number":
      appendLiteral(doc, parent, formatNumber(expression.value));
      return;
    case "text":
      appendLiteral(doc, parent, expression.value);
      return;
    case "variable": {
      if (!context.variables.has(expression.name)) {
        throw new Error(`Undeclared variable "${expression.name}".`);
      }
      const variable = doc.createElement("block");
      variable.setAttribute("var", expression.name);
      parent.appendChild(variable);
      return;
    }
    case "binary":
      appendBinaryExpression(doc, parent, expression, context);
      return;
    case "call":
      if (expression.inputs.length === 0 && context.variables.has(expression.name)) {
        const variable = doc.createElement("block");
        variable.setAttribute("var", expression.name);
        parent.appendChild(variable);
        return;
      }
      appendCustomCall(doc, parent, expression, context);
      return;
    default: {
      const exhaustive: never = expression;
      throw new Error(`Unsupported expression: ${String(exhaustive)}`);
    }
  }
}

function appendScript(
  doc: XmlDocument,
  parent: XmlElement,
  statements: StatementNode[],
  context: CompileContext
): void {
  const script = doc.createElement("script");
  for (const statement of statements) {
    appendStatementBlock(doc, script, statement, context);
  }
  parent.appendChild(script);
}

function appendConditional(
  doc: XmlDocument,
  parent: XmlElement,
  condition: ExpressionNode,
  thenBody: StatementNode[],
  branches: IfBranchNode[],
  elseBody: StatementNode[],
  context: CompileContext
): void {
  const block = doc.createElement("block");
  block.setAttribute(
    "s",
    branches.length > 0 || elseBody.length > 0 ? "doIfElse" : "doIf"
  );
  appendExpression(doc, block, condition, context);
  appendScript(doc, block, thenBody, context);
  if (block.getAttribute("s") === "doIf") {
    block.appendChild(doc.createElement("list"));
  } else {
    const elseScript = doc.createElement("script");
    const [branch, ...remainingBranches] = branches;
    if (branch) {
      appendConditional(
        doc,
        elseScript,
        branch.condition,
        branch.body,
        remainingBranches,
        elseBody,
        context
      );
    } else {
      for (const statement of elseBody) {
        appendStatementBlock(doc, elseScript, statement, context);
      }
    }
    block.appendChild(elseScript);
  }
  parent.appendChild(block);
}

function appendStatementBlock(
  doc: XmlDocument,
  parent: XmlElement,
  statement: StatementNode,
  context: CompileContext
): void {
  const block = doc.createElement("block");

  switch (statement.kind) {
    case "move":
      block.setAttribute("s", "forward");
      appendExpression(doc, block, statement.distance, context);
      break;
    case "turn": {
      block.setAttribute("s", statement.direction === "right" ? "turn" : "turnLeft");
      if (statement.angle.unit === "turn") {
        appendLiteral(
          doc,
          block,
          formatNumber(angleInDegrees(statement.angle))
        );
      } else {
        appendExpression(
          doc,
          block,
          statement.angle.amount as ExpressionNode,
          context
        );
      }
      break;
    }
    case "pen":
      block.setAttribute("s", statement.state);
      break;
    case "repeat": {
      block.setAttribute("s", "doRepeat");
      appendExpression(doc, block, statement.count, context);
      const nestedScript = doc.createElement("script");
      for (const child of statement.body) {
        appendStatementBlock(doc, nestedScript, child, context);
      }
      block.appendChild(nestedScript);
      break;
    }
    case "set":
      block.setAttribute("s", "doSetVar");
      appendLiteral(doc, block, statement.name);
      appendExpression(doc, block, statement.value, context);
      break;
    case "report":
      block.setAttribute("s", "doReport");
      appendExpression(doc, block, statement.value, context);
      break;
    case "stop":
      block.setAttribute("s", "doStopThis");
      appendOption(
        doc,
        block,
        statement.scope === "all" ? "all" : "this script"
      );
      break;
    case "if":
      appendConditional(
        doc,
        parent,
        statement.condition,
        statement.thenBody,
        statement.elseIfs,
        statement.elseBody,
        context
      );
      return;
    case "for":
      block.setAttribute("s", "doFor");
      appendLiteral(doc, block, statement.variable);
      appendExpression(doc, block, statement.start, context);
      appendExpression(doc, block, statement.end, context);
      appendScript(doc, block, statement.body, context);
      break;
    case "say":
      if (Array.isArray(statement.duration)) {
        block.setAttribute("s", "bubble");
        appendExpression(doc, block, statement.value, context);
      } else {
        block.setAttribute("s", "doSayFor");
        appendExpression(doc, block, statement.value, context);
        appendExpression(doc, block, statement.duration, context);
      }
      break;
    case "call":
      appendCustomCall(doc, parent, statement, context);
      return;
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
  hat: HatScriptNode,
  context: CompileContext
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

  const variables = new Set([
    ...collectAssignedVariables(hat.body),
    ...collectLoopVariables(hat.body),
  ]);
  appendLocalDeclarations(doc, script, variables);
  const hatContext = { definitions: context.definitions, variables };

  for (const statement of hat.body) {
    appendStatementBlock(doc, script, statement, hatContext);
  }
  scripts.appendChild(script);
}

function collectAssignedVariables(
  statements: StatementNode[],
  assigned = new Set<string>()
): Set<string> {
  for (const statement of statements) {
    switch (statement.kind) {
      case "set":
        assigned.add(statement.name);
        break;
      case "repeat":
        collectAssignedVariables(statement.body, assigned);
        break;
      case "if":
        collectAssignedVariables(statement.thenBody, assigned);
        for (const branch of statement.elseIfs) {
          collectAssignedVariables(branch.body, assigned);
        }
        collectAssignedVariables(statement.elseBody, assigned);
        break;
      case "for":
        collectAssignedVariables(statement.body, assigned);
        break;
      default:
        break;
    }
  }
  return assigned;
}

function collectLoopVariables(
  statements: StatementNode[],
  variables = new Set<string>()
): Set<string> {
  for (const statement of statements) {
    switch (statement.kind) {
      case "repeat":
        collectLoopVariables(statement.body, variables);
        break;
      case "if":
        collectLoopVariables(statement.thenBody, variables);
        for (const branch of statement.elseIfs) {
          collectLoopVariables(branch.body, variables);
        }
        collectLoopVariables(statement.elseBody, variables);
        break;
      case "for":
        variables.add(statement.variable);
        collectLoopVariables(statement.body, variables);
        break;
      default:
        break;
    }
  }
  return variables;
}

function appendLocalDeclarations(
  doc: XmlDocument,
  script: XmlElement,
  variables: Set<string>
): void {
  if (variables.size === 0) {
    return;
  }
  const declaration = doc.createElement("block");
  declaration.setAttribute("s", "doDeclareVariables");
  const list = doc.createElement("list");
  for (const variable of variables) {
    appendLiteral(doc, list, variable);
  }
  declaration.appendChild(list);
  script.appendChild(declaration);
}

function appendDefinition(
  doc: XmlDocument,
  blocks: XmlElement,
  definition: DefinitionNode,
  definitions: Map<string, DefinitionNode>
): void {
  const blockDefinition = doc.createElement("block-definition");
  blockDefinition.setAttribute("s", definitionSignature(definition));
  blockDefinition.setAttribute(
    "type",
    definition.reporter ? "reporter" : "command"
  );
  blockDefinition.setAttribute(
    "category",
    definition.name.startsWith("draw ") ? "motion" : "operators"
  );
  if (definition.reporter) {
    blockDefinition.setAttribute("reports", "any");
  }
  for (const tagName of ["header", "code", "translations"]) {
    blockDefinition.appendChild(doc.createElement(tagName));
  }
  const inputs = doc.createElement("inputs");
  for (const _input of definition.inputs) {
    const input = doc.createElement("input");
    input.setAttribute("type", "%s");
    input.setAttribute("initial", "1");
    inputs.appendChild(input);
  }
  blockDefinition.appendChild(inputs);

  const script = doc.createElement("script");
  const assigned = collectAssignedVariables(definition.body);
  const loopVariables = collectLoopVariables(definition.body);
  const localDeclarations = new Set(
    [...assigned, ...loopVariables].filter(
      (variable) => !definition.inputs.includes(variable),
    ),
  );
  const contextVariables = new Set([
    ...definition.inputs,
    ...localDeclarations,
  ]);
  appendLocalDeclarations(doc, script, localDeclarations);
  const context = { definitions, variables: contextVariables };
  for (const statement of definition.body) {
    appendStatementBlock(doc, script, statement, context);
  }
  blockDefinition.appendChild(script);
  blocks.appendChild(blockDefinition);
}

export async function compileAccessibleScriptToXml(
  source: string,
  projectName = "Accessible Script Proof",
  projectNotes = ""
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
  const notes = requireElement(
    project.getElementsByTagName("notes").item(0),
    "project notes"
  );
  while (notes.firstChild) {
    notes.removeChild(notes.firstChild);
  }
  if (projectNotes.length > 0) {
    notes.appendChild(doc.createTextNode(projectNotes));
  }

  const sprite = requireElement(
    doc.getElementsByTagName("sprite").item(0),
    "sprite"
  );
  const scripts = requireElement(
    sprite.getElementsByTagName("scripts").item(0),
    "sprite scripts"
  );
  const scene = requireElement(
    doc.getElementsByTagName("scene").item(0),
    "scene"
  );
  scene.setAttribute("name", projectName);
  const sceneNotes = requireElement(
    scene.getElementsByTagName("notes").item(0),
    "scene notes"
  );
  while (sceneNotes.firstChild) {
    sceneNotes.removeChild(sceneNotes.firstChild);
  }
  if (projectNotes.length > 0) {
    sceneNotes.appendChild(doc.createTextNode(projectNotes));
  }
  const blocks = requireElement(
    scene.getElementsByTagName("blocks").item(0),
    "scene blocks"
  );

  while (scripts.firstChild) {
    scripts.removeChild(scripts.firstChild);
  }
  while (blocks.firstChild) {
    blocks.removeChild(blocks.firstChild);
  }

  const definitions = new Map<string, DefinitionNode>();
  for (const topLevel of program) {
    if (topLevel.kind === "definition") {
      definitions.set(topLevel.name, topLevel);
    }
  }
  const hatContext = { definitions, variables: new Set<string>() };
  for (const topLevel of program) {
    if (topLevel.kind === "definition") {
      appendDefinition(doc, blocks, topLevel, definitions);
    } else if (topLevel.kind === "hatScript") {
      appendHatScript(doc, scripts, topLevel, hatContext);
    } else {
      requireKind(topLevel, "hatScript", "top-level item");
    }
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
