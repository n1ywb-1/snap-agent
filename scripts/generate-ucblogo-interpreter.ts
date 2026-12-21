#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import peggy from "peggy";

interface Location {
  line: number;
  column: number;
  offset: number;
}

interface Expression {
  type: string;
  expression?: Expression;
  elements?: Expression[];
  alternatives?: Expression[];
  name?: string;
  label?: string;
  value?: string;
  code?: string;
  parts?: Array<string | [string, string]>;
  inverted?: boolean;
  ignoreCase?: boolean;
  location?: {
    start: Location;
  };
}

interface Rule {
  name: string;
  expression: Expression;
}

interface GrammarAst {
  rules: Rule[];
}

const repositoryRoot = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "..",
);
const defaultGrammarPath = resolve(
  repositoryRoot,
  "grammar",
  "accessible-script.pegjs",
);
const defaultOutputPath = resolve(
  repositoryRoot,
  "generated",
  "accessible-script-ucblogo.lg",
);

function logoWord(value: string): string {
  const escaped = value.replace(/([\\|])/g, "\\$1");
  return `|${escaped}|`;
}

function compileCharacterClass(expression: Expression): string {
  const parts = expression.parts;
  if (!Array.isArray(parts)) {
    throw new Error("Peggy character class is missing its parts.");
  }

  const ranges = parts.map((part) => {
    if (typeof part === "string") {
      const code = part.codePointAt(0);
      if (code === undefined) {
        throw new Error("Peggy character class contains an empty value.");
      }
      return `[${code} ${code}]`;
    }

    const low = part[0].codePointAt(0);
    const high = part[1].codePointAt(0);
    if (low === undefined || high === undefined) {
      throw new Error("Peggy character class contains an invalid range.");
    }
    return `[${low} ${high}]`;
  });

  return `[CLASS ${expression.inverted === true ? "TRUE" : "FALSE"} ${
    ranges.length === 0 ? "[]" : `[${ranges.join(" ")}]`
  }]`;
}

function splitObjectFields(source: string): string[] {
  const fields: string[] = [];
  let start = 0;
  let depth = 0;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (character === "(" || character === "[" || character === "{") {
      depth += 1;
    } else if (character === ")" || character === "]" || character === "}") {
      depth -= 1;
    } else if (character === "," && depth === 0) {
      fields.push(source.slice(start, index).trim());
      start = index + 1;
    }
  }

  const finalField = source.slice(start).trim();
  if (finalField.length > 0) {
    fields.push(finalField);
  }
  return fields;
}

function compileAstAction(code: string): string | null {
  const match = code.match(
    /return\s+ast\s*\(\s*"([^"]+)"\s*(?:,\s*\{\s*([\s\S]*?)\s*\})?\s*\)\s*;/,
  );
  if (!match) {
    return null;
  }

  const kind = match[1];
  if (kind === undefined) {
    return null;
  }

  const fieldSource = match[2] ?? "";
  const fields = fieldSource.length === 0
    ? []
    : splitObjectFields(fieldSource);
  const compiledFields: string[] = [];

  for (const field of fields) {
    const shorthand = field.match(/^([A-Za-z][A-Za-z0-9]*)$/);
    if (shorthand?.[1] !== undefined) {
      compiledFields.push(
        `[FIELD ${shorthand[1]} LABEL ${shorthand[1]}]`,
      );
      continue;
    }

    const constant = field.match(
      /^([A-Za-z][A-Za-z0-9]*)\s*:\s*"([^"]*)"$/,
    );
    if (constant?.[1] !== undefined && constant[2] !== undefined) {
      compiledFields.push(
        `[FIELD ${constant[1]} CONST ${logoWord(constant[2])}]`,
      );
      continue;
    }

    const renamed = field.match(
      /^([A-Za-z][A-Za-z0-9]*)\s*:\s*([A-Za-z][A-Za-z0-9]*)$/,
    );
    if (renamed?.[1] !== undefined && renamed[2] !== undefined) {
      compiledFields.push(
        `[FIELD ${renamed[1]} LABEL ${renamed[2]}]`,
      );
      continue;
    }

    const present = field.match(
      /^([A-Za-z][A-Za-z0-9]*)\s*:\s*([A-Za-z][A-Za-z0-9]*)\s*!==\s*null$/,
    );
    if (present?.[1] !== undefined && present[2] !== undefined) {
      compiledFields.push(
        `[FIELD ${present[1]} PRESENT ${present[2]}]`,
      );
      continue;
    }

    const optional = field.match(
      /^([A-Za-z][A-Za-z0-9]*)\s*:\s*([A-Za-z][A-Za-z0-9]*)\s*===\s*null\s*\?\s*\[\]\s*:\s*([A-Za-z][A-Za-z0-9]*)$/,
    );
    if (
      optional?.[1] !== undefined
      && optional[2] !== undefined
      && optional[3] !== undefined
      && optional[2] === optional[3]
    ) {
      compiledFields.push(
        `[FIELD ${optional[1]} OPTIONAL ${optional[2]}]`,
      );
      continue;
    }

    const member = field.match(
      /^([A-Za-z][A-Za-z0-9]*)\s*:\s*([A-Za-z][A-Za-z0-9]*)\.([A-Za-z][A-Za-z0-9]*)$/,
    );
    if (
      member?.[1] !== undefined
      && member[2] !== undefined
      && member[3] !== undefined
    ) {
      compiledFields.push(
        `[FIELD ${member[1]} MEMBER ${member[2]} ${member[3]}]`,
      );
      continue;
    }

    const trimmed = field.match(
      /^([A-Za-z][A-Za-z0-9]*)\s*:\s*([A-Za-z][A-Za-z0-9]*)\.trimEnd\(\)$/,
    );
    if (trimmed?.[1] !== undefined && trimmed[2] !== undefined) {
      compiledFields.push(
        `[FIELD ${trimmed[1]} TRIM ${trimmed[2]}]`,
      );
      continue;
    }

    const scope = field.match(
      /^([A-Za-z][A-Za-z0-9]*)\s*:\s*([A-Za-z][A-Za-z0-9]*)\s*===\s*null\s*\?\s*"([^"]*)"\s*:\s*([A-Za-z][A-Za-z0-9]*)$/,
    );
    if (
      scope?.[1] !== undefined
      && scope[2] !== undefined
      && scope[3] !== undefined
      && scope[4] !== undefined
      && scope[2] === scope[4]
    ) {
      compiledFields.push(
        `[FIELD ${scope[1]} OPTIONALCONST ${scope[2]} ${
          logoWord(scope[3])
        }]`,
      );
      continue;
    }

    return null;
  }

  return `[BUILD ${logoWord(kind)}${
    compiledFields.length === 0
      ? ""
      : ` ${compiledFields.join(" ")}`
  }]`;
}

function compileAction(code: string): string {
  const normalized = code.trim().replace(/\s+/g, " ");
  if (
    normalized === 'return ast("number", { value: Number(value) });'
  ) {
    return "[NUMBER value]";
  }
  const astAction = compileAstAction(code);
  if (astAction !== null) {
    return astAction;
  }

  const number = normalized.match(
    /^return Number\(([_A-Za-z][_A-Za-z0-9]*)\);$/,
  );
  if (number?.[1] !== undefined) {
    return `[NUMBER ${number[1]}]`;
  }

  if (/^return foldBinary\((\w+),\s*(\w+)\);$/.test(normalized)) {
    const match = normalized.match(
      /^return foldBinary\((\w+),\s*(\w+)\);$/,
    );
    if (match?.[1] !== undefined && match[2] !== undefined) {
      return `[FOLD ${match[1]} ${match[2]}]`;
    }
  }

  const pair = normalized.match(/^return \[(\w+),\s*(\w+)\];$/);
  if (pair?.[1] !== undefined && pair[2] !== undefined) {
    return `[PAIR ${pair[1]} ${pair[2]}]`;
  }

  const constantPair = normalized.match(
    /^return \["([^"]+)",\s*(\w+)\];$/,
  );
  if (constantPair?.[1] !== undefined && constantPair[2] !== undefined) {
    return `[CONSTPAIR ${logoWord(constantPair[1])} ${constantPair[2]}]`;
  }

  const prepend = normalized.match(
    /^return \[(\w+),\s*\.\.\.(\w+)\];$/,
  );
  if (prepend?.[1] !== undefined && prepend[2] !== undefined) {
    return `[PREPEND ${prepend[1]} ${prepend[2]}]`;
  }

  if (
    normalized === 'return slots === null ? [] : slots;'
  ) {
    return "[OPTIONAL slots]";
  }

  if (
    normalized === 'return [first, ...rest].join(" ");'
  ) {
    return "[JOINWORDS first rest]";
  }

  if (
    normalized.startsWith(
      'return tail === null ? left : ast("binary",',
    )
  ) {
    return "[OPTIONALBINARY left tail]";
  }

  const returnedLabel = normalized.match(
    /^return ([_A-Za-z][_A-Za-z0-9]*);$/,
  );
  if (returnedLabel?.[1] !== undefined) {
    return `[RET ${returnedLabel[1]}]`;
  }

  const stringConstant = normalized.match(/^return "([^"]*)";$/);
  if (stringConstant?.[1] !== undefined) {
    return `[CONST ${logoWord(stringConstant[1])}]`;
  }

  const numericConstant = normalized.match(
    /^return (-?(?:\d+(?:\.\d*)?|\.\d+)(?:\s*\/\s*-?(?:\d+(?:\.\d*)?|\.\d+))?)\s*;$/,
  );
  if (numericConstant?.[1] !== undefined) {
    const parts = numericConstant[1].split(/\s*\/\s*/);
    const value = parts.length === 2
      ? Number(parts[0]) / Number(parts[1])
      : Number(parts[0]);
    return `[CONST ${value}]`;
  }

  return "[RAW]";
}

function compileExpression(expression: Expression): string {
  switch (expression.type) {
    case "action": {
      if (expression.expression === undefined || expression.code === undefined) {
        throw new Error("Peggy action is missing its expression or code.");
      }
      return `[ACT ${compileAction(expression.code)} ${
        compileExpression(expression.expression)
      }]`;
    }
    case "choice":
    case "sequence": {
      const children = expression.type === "choice"
        ? expression.alternatives
        : expression.elements;
      if (!Array.isArray(children)) {
        throw new Error(`Peggy ${expression.type} is missing its children.`);
      }
      return `[${expression.type === "choice" ? "ALT" : "SEQ"} [${
        children.map(compileExpression).join(" ")
      }]]`;
    }
    case "labeled":
      if (expression.expression === undefined || expression.label === undefined) {
        throw new Error("Peggy labeled expression is incomplete.");
      }
      return `[LABEL ${expression.label} ${
        compileExpression(expression.expression)
      }]`;
    case "rule_ref":
      if (expression.name === undefined) {
        throw new Error("Peggy rule reference is missing its name.");
      }
      return `[RULE ${logoWord(expression.name)}]`;
    case "literal":
      if (expression.value === undefined) {
        throw new Error("Peggy literal is missing its value.");
      }
      if (expression.value.includes("\r") || expression.value.includes("\n")) {
        return `[CHARS [${Array.from(
          expression.value,
          (character) => character.codePointAt(0) ?? 0,
        ).join(" ")}]]`;
      }
      return `[LIT ${logoWord(expression.value)}]`;
    case "class":
      return compileCharacterClass(expression);
    case "any":
      return "[ANY]";
    case "simple_and":
      if (expression.expression === undefined) {
        throw new Error("Peggy positive lookahead is missing its expression.");
      }
      return `[AND ${compileExpression(expression.expression)}]`;
    case "simple_not":
      if (expression.expression === undefined) {
        throw new Error("Peggy negative lookahead is missing its expression.");
      }
      return `[NOT ${compileExpression(expression.expression)}]`;
    case "zero_or_more":
      if (expression.expression === undefined) {
        throw new Error("Peggy zero-or-more expression is incomplete.");
      }
      return `[STAR ${compileExpression(expression.expression)}]`;
    case "one_or_more":
      if (expression.expression === undefined) {
        throw new Error("Peggy one-or-more expression is incomplete.");
      }
      return `[PLUS ${compileExpression(expression.expression)}]`;
    case "optional":
      if (expression.expression === undefined) {
        throw new Error("Peggy optional expression is incomplete.");
      }
      return `[OPT ${compileExpression(expression.expression)}]`;
    case "text":
      if (expression.expression === undefined) {
        throw new Error("Peggy text expression is incomplete.");
      }
      return `[TEXT ${compileExpression(expression.expression)}]`;
    case "named":
    case "group":
      if (expression.expression === undefined) {
        throw new Error(`Peggy ${expression.type} expression is incomplete.`);
      }
      return compileExpression(expression.expression);
    default:
      throw new Error(
        `Unsupported Peggy expression "${expression.type}"${
          expression.location === undefined
            ? ""
            : ` at line ${expression.location.start.line}`
        }.`,
      );
  }
}

function runtimeSource(rules: Rule[]): string {
  const ruleProcedureNames = rules.map(
    (rule) => `peg.rule.${rule.name}`,
  );
  const compiledRules = rules.map((rule) =>
    compileExpression(rule.expression)
  );
  const generatedRules = compiledRules.map(
    (compiled, index) =>
      `to ${ruleProcedureNames[index]}\n  output ${compiled}\nend`,
  );

  return `; Generated from grammar/accessible-script.pegjs.
; Regenerate with: npm run generate:ucblogo
; Edit a peg.rule.* procedure, or run peg.editgrammar, to experiment.
; Co-authored by GitHub Copilot. Scope: generated UCBLogo PEG runtime POC.

make "peg.grammar.procedures [${ruleProcedureNames.join(" ")}]

${generatedRules.join("\n\n")}

to peg.yes :position :value
  output (list "YES :position :value)
end

to peg.no :position
  if greaterp :position :peg.furthest [make "peg.furthest :position]
  output (list "NO :position [])
end

to peg.result.position :result
  output item 2 :result
end

to peg.result.value :result
  output item 3 :result
end

to peg.slice :start :finish
  localmake "value (word)
  if :start > :finish [output :value]
  localmake "index :start
  while [:index <= :finish] [
    make "value word :value item :index :peg.source
    make "index :index + 1
  ]
  output :value
end

to peg.match :op :position
  localmake "tag first :op
  if equalp :tag "RULE [output peg.match.rule item 2 :op :position]
  if equalp :tag "LIT [output peg.match.literal item 2 :op :position]
  if equalp :tag "CHARS [output peg.match.chars item 2 :op :position]
  if equalp :tag "CLASS [output peg.match.class :op :position]
  if equalp :tag "ANY [output peg.match.any :position]
  if equalp :tag "SEQ [output peg.match.sequence item 2 :op :position]
  if equalp :tag "ALT [output peg.match.choice item 2 :op :position]
  if equalp :tag "STAR [output peg.match.star item 2 :op :position]
  if equalp :tag "PLUS [output peg.match.plus item 2 :op :position]
  if equalp :tag "OPT [output peg.match.optional item 2 :op :position]
  if equalp :tag "AND [output peg.match.and item 2 :op :position]
  if equalp :tag "NOT [output peg.match.not item 2 :op :position]
  if equalp :tag "TEXT [output peg.match.text item 2 :op :position]
  if equalp :tag "LABEL [
    output peg.match.label item 2 :op item 3 :op :position
  ]
  if equalp :tag "ACT [
    output peg.match.action item 2 :op item 3 :op :position
  ]
  print (sentence "UNKNOWN.PEG.OP :tag)
  output peg.no :position
end

to peg.match.rule :name :position
  localmake "rule.procedure word "peg.rule. :name
  if not procedurep :rule.procedure [
    print (sentence "UNKNOWN.PEG.RULE :name)
    output peg.no :position
  ]
  localmake "operation run (list :rule.procedure)
  output peg.match :operation :position
end

to peg.match.literal :literal :position
  localmake "finish ((:position + (count :literal)) - 1)
  if greaterp :finish (count :peg.source) [output peg.no :position]
  if not equalp :literal peg.slice :position :finish [
    output peg.no :position
  ]
  output peg.yes (:finish + 1) :literal
end

to peg.match.chars :codes :position
  localmake "finish ((:position + (count :codes)) - 1)
  if greaterp :finish (count :peg.source) [
    output peg.no :position
  ]
  localmake "index 1
  while [:index <= count :codes] [
    if not equalp ascii item (:position + :index - 1) :peg.source ~
        item :index :codes [
      output peg.no :position
    ]
    make "index :index + 1
  ]
  output peg.yes (:finish + 1) peg.slice :position :finish
end

to peg.match.any :position
  if greaterp :position (count :peg.source) [output peg.no :position]
  output peg.yes (:position + 1) item :position :peg.source
end

to peg.class.member :code :ranges
  localmake "index 1
  while [:index <= count :ranges] [
    localmake "range item :index :ranges
    if and [:code >= first :range] [:code <= item 2 :range] [output "true]
    make "index :index + 1
  ]
  output "false
end

to peg.match.class :op :position
  if greaterp :position (count :peg.source) [output peg.no :position]
  localmake "inside peg.class.member ~
    (ascii item :position :peg.source) item 3 :op
  if equalp item 2 :op "TRUE [make "inside not :inside]
  if not :inside [output peg.no :position]
  output peg.yes (:position + 1) item :position :peg.source
end

to peg.match.sequence :ops :position
  localmake "start :position
  localmake "values []
  localmake "remaining :ops
  while [not emptyp :remaining] [
    localmake "result peg.match first :remaining :position
    if equalp first :result "NO [output peg.no :start]
    make "position peg.result.position :result
    make "values lput peg.result.value :result :values
    make "remaining butfirst :remaining
  ]
  output peg.yes :position :values
end

to peg.match.choice :ops :position
  localmake "remaining :ops
  while [not emptyp :remaining] [
    localmake "result peg.match first :remaining :position
    if equalp first :result "YES [output :result]
    make "remaining butfirst :remaining
  ]
  output peg.no :position
end

to peg.match.star :op :position
  localmake "values []
  localmake "done "false
  while [not :done] [
    localmake "result peg.match :op :position
    if equalp first :result "NO [make "done "true]
    if equalp first :result "YES [
      localmake "next peg.result.position :result
      if equalp :next :position [make "done "true]
      if not :done [
        make "position :next
        make "values lput peg.result.value :result :values
      ]
    ]
  ]
  output peg.yes :position :values
end

to peg.match.plus :op :position
  localmake "first.result peg.match :op :position
  if equalp first :first.result "NO [output peg.no :position]
  localmake "first.position peg.result.position :first.result
  localmake "rest peg.match.star :op :first.position
  output peg.yes peg.result.position :rest ~
    fput peg.result.value :first.result peg.result.value :rest
end

to peg.match.optional :op :position
  localmake "result peg.match :op :position
  if equalp first :result "YES [output :result]
  output peg.yes :position []
end

to peg.match.and :op :position
  localmake "result peg.match :op :position
  if equalp first :result "NO [output peg.no :position]
  output peg.yes :position peg.result.value :result
end

to peg.match.not :op :position
  localmake "result peg.match :op :position
  if equalp first :result "YES [output peg.no :position]
  output peg.yes :position []
end

to peg.match.text :op :position
  localmake "result peg.match :op :position
  if equalp first :result "NO [output peg.no :position]
  localmake "finish difference (peg.result.position :result) 1
  output peg.yes peg.result.position :result peg.slice :position :finish
end

to peg.match.label :label :op :position
  localmake "result peg.match :op :position
  if equalp first :result "NO [output :result]
  output peg.yes peg.result.position :result ~
    (list "CAP :label peg.result.value :result)
end

to peg.capture.find :name :value
  if not listp :value [output []]
  if emptyp :value [output []]
  if equalp first :value "CAP [
    if equalp item 2 :value :name [
      output (list "FOUND item 3 :value)
    ]
    output peg.capture.find :name item 3 :value
  ]
  localmake "remaining :value
  while [not emptyp :remaining] [
    localmake "found peg.capture.find :name first :remaining
    if not emptyp :found [output :found]
    make "remaining butfirst :remaining
  ]
  output []
end

to peg.capture.value :name :value
  localmake "found peg.capture.find :name :value
  if emptyp :found [output []]
  output item 2 :found
end

to peg.binary :operator :left :right
  output (list "NODE "binary
    (list
      (list "operator :operator)
      (list "left :left)
      (list "right :right)))
end

to peg.trim.right :value
  if emptyp :value [output :value]
  if equalp last :value char 32 [
    output peg.trim.right butlast :value
  ]
  if equalp last :value char 9 [
    output peg.trim.right butlast :value
  ]
  output :value
end

to peg.build.node :kind :fields :value
  localmake "built.fields []
  localmake "remaining :fields
  while [not emptyp :remaining] [
    localmake "field first :remaining
    localmake "field.value []
    if equalp item 3 :field "LABEL [
      make "field.value peg.capture.value item 4 :field :value
    ]
    if equalp item 3 :field "CONST [
      make "field.value item 4 :field
    ]
    if equalp item 3 :field "PRESENT [
      make "field.value ~
        not emptyp peg.capture.value item 4 :field :value
    ]
    if equalp item 3 :field "OPTIONAL [
      make "field.value peg.capture.value item 4 :field :value
    ]
    if equalp item 3 :field "MEMBER [
      localmake "member.node peg.capture.value item 4 :field :value
      make "field.value peg.node.field :member.node item 5 :field
    ]
    if equalp item 3 :field "TRIM [
      make "field.value peg.trim.right ~
        peg.capture.value item 4 :field :value
    ]
    if equalp item 3 :field "OPTIONALCONST [
      localmake "optional.value peg.capture.value item 4 :field :value
      make "field.value ifelse emptyp :optional.value ~
        [item 5 :field] [:optional.value]
    ]
    make "built.fields lput (list item 2 :field :field.value) :built.fields
    make "remaining butfirst :remaining
  ]
  output (list "NODE :kind :built.fields)
end

to peg.action :action :value
  localmake "tag first :action
  if equalp :tag "RAW [output :value]
  if equalp :tag "RET [output peg.capture.value item 2 :action :value]
  if equalp :tag "CONST [output item 2 :action]
  if equalp :tag "NUMBER [output peg.capture.value item 2 :action :value]
  if equalp :tag "OPTIONAL [
    output peg.capture.value item 2 :action :value
  ]
  if equalp :tag "PREPEND [
    output fput
      peg.capture.value item 2 :action :value
      peg.capture.value item 3 :action :value
  ]
  if equalp :tag "CONSTPAIR [
    output (list item 2 :action
      peg.capture.value item 3 :action :value)
  ]
  if equalp :tag "JOINWORDS [
    output peg.words.join fput
      peg.capture.value item 2 :action :value
      peg.capture.value item 3 :action :value
  ]
  if equalp :tag "PAIR [
    output (list
      peg.capture.value item 2 :action :value
      peg.capture.value item 3 :action :value)
  ]
  if equalp :tag "FOLD [
    output peg.fold.capture item 2 :action item 3 :action :value
  ]
  if equalp :tag "OPTIONALBINARY [
    localmake "left peg.capture.value item 2 :action :value
    localmake "tail peg.capture.value item 3 :action :value
    if emptyp :tail [output :left]
    output peg.binary first :tail :left item 2 :tail
  ]
  if equalp :tag "BUILD [
    output peg.build.node item 2 :action butfirst butfirst :action :value
  ]
  print (sentence "UNKNOWN.PEG.ACTION :tag)
  output :value
end

to peg.fold.capture :head :tail :value
  localmake "result peg.capture.value :head :value
  localmake "remaining peg.capture.value :tail :value
  while [not emptyp :remaining] [
    localmake "pair first :remaining
    make "result peg.binary first :pair :result item 2 :pair
    make "remaining butfirst :remaining
  ]
  output :result
end

to peg.match.action :action :op :position
  localmake "result peg.match :op :position
  if equalp first :result "NO [output :result]
  output peg.yes peg.result.position :result ~
    peg.action :action peg.result.value :result
end

to peg.node.field :node :name
  localmake "remaining item 3 :node
  while [not emptyp :remaining] [
    localmake "field first :remaining
    if equalp first :field :name [output item 2 :field]
    make "remaining butfirst :remaining
  ]
  output []
end

to peg.safe.name :name
  localmake "result (word)
  localmake "index 1
  while [:index <= count :name] [
    localmake "character item :index :name
    if equalp ascii :character 32 [
      make "character ".
    ]
    make "result (word :result :character)
    make "index :index + 1
  ]
  output :result
end

to peg.procedure.name :name
  output (word "peg.user. peg.safe.name :name)
end

to peg.variable.name :name
  output peg.safe.name :name
end

to peg.variable.reference :name
  output (word ": peg.variable.name :name)
end

to peg.definition.find :name
  localmake "remaining :peg.definitions
  while [not emptyp :remaining] [
    localmake "candidate first :remaining
    if equalp item 2 :candidate "definition [
      if equalp peg.node.field :candidate "name :name [
        output :candidate
      ]
    ]
    make "remaining butfirst :remaining
  ]
  output []
end

to peg.compile.arguments :arguments
  localmake "compiled []
  localmake "remaining :arguments
  while [not emptyp :remaining] [
    make "compiled sentence :compiled ~
      peg.compile.expression first :remaining
    make "remaining butfirst :remaining
  ]
  output :compiled
end

to peg.compile.call :call
  localmake "name peg.node.field :call "name
  localmake "arguments peg.node.field :call "inputs
  output sentence (list peg.procedure.name :name) ~
    peg.compile.arguments :arguments
end

to peg.compile.binary :expression
  localmake "operator peg.node.field :expression "operator
  localmake "left peg.compile.expression ~
    peg.node.field :expression "left
  localmake "right peg.compile.expression ~
    peg.node.field :expression "right
  if equalp :operator "plus [
    output (sentence [sum] :left :right)
  ]
  if equalp :operator "minus [
    output (sentence [difference] :left :right)
  ]
  if equalp :operator "times [
    output (sentence [product] :left :right)
  ]
  if equalp :operator "|divided by| [
    output (sentence [quotient] :left :right)
  ]
  if equalp :operator "mod [
    output (sentence [remainder] :left :right)
  ]
  if equalp :operator "equals [
    output (sentence [equalp] :left :right)
  ]
  if equalp :operator "|less than| [
    output (sentence [lessp] :left :right)
  ]
  if equalp :operator "|greater than| [
    output (sentence [greaterp] :left :right)
  ]
  if equalp :operator "|not equal to| [
    output (sentence [not equalp] :left :right)
  ]
  if equalp :operator "and [
    output (sentence [and] :left :right)
  ]
  if equalp :operator "or [
    output (sentence [or] :left :right)
  ]
  throw "error (sentence "UNSUPPORTED.OPERATOR :operator)
end

to peg.compile.expression :expression
  if numberp :expression [output (list :expression)]
  if not listp :expression [
    throw "error [Unsupported expression.]
  ]
  localmake "kind item 2 :expression
  if equalp :kind "binary [
    output peg.compile.binary :expression
  ]
  if equalp :kind "variable [
    output (list peg.variable.reference ~
      peg.node.field :expression "name)
  ]
  if equalp :kind "text [
    localmake "value peg.node.field :expression "value
    output (list word "" :value)
  ]
  if equalp :kind "call [
    localmake "definition peg.definition.find ~
      peg.node.field :expression "name
    if emptyp peg.node.field :expression "inputs [
      if emptyp :definition [
        output (list peg.variable.reference ~
          peg.node.field :expression "name)
      ]
    ]
    output peg.compile.call :expression
  ]
  throw "error (sentence "UNSUPPORTED.EXPRESSION :kind)
end

to peg.compile.angle :angle
  localmake "amount peg.compile.expression ~
    peg.node.field :angle "amount
  if equalp peg.node.field :angle "unit "turn [
    output (sentence [product] :amount [360])
  ]
  output :amount
end

to peg.compile.block :statements
  localmake "compiled []
  localmake "remaining :statements
  while [not emptyp :remaining] [
    make "compiled lput ~
      (peg.compile.statement first :remaining) :compiled
    make "remaining butfirst :remaining
  ]
  output :compiled
end

to peg.compile.instructions :statements
  localmake "result []
  localmake "remaining peg.compile.block :statements
  while [not emptyp :remaining] [
    make "result sentence :result first :remaining
    make "remaining butfirst :remaining
  ]
  output :result
end

to peg.compile.elseifs :branches :fallback
  if emptyp :branches [
    output peg.compile.instructions :fallback
  ]
  localmake "branch first :branches
  localmake "condition.node peg.node.field :branch "condition
  localmake "body peg.node.field :branch "body
  localmake "nested peg.compile.elseifs ~
    (butfirst :branches) :fallback
  output (sentence
    [ifelse]
    peg.compile.expression :condition.node
    (list peg.compile.instructions :body)
    (list :nested))
end

to peg.compile.if :statement
  localmake "condition.node peg.node.field :statement "condition
  localmake "then.node peg.node.field :statement "thenBody
  localmake "condition peg.compile.expression :condition.node
  localmake "then.body peg.compile.instructions :then.node
  localmake "branches peg.node.field :statement "elseIfs
  localmake "fallback peg.node.field :statement "elseBody
  if and emptyp :branches emptyp :fallback [
    output (sentence [if] :condition (list :then.body))
  ]
  output (sentence
    [ifelse]
    :condition
    (list :then.body)
    (list peg.compile.elseifs :branches :fallback))
end

to peg.compile.statement :statement
  localmake "kind item 2 :statement
  if equalp :kind "move [
    localmake "distance peg.node.field :statement "distance
    output (sentence [peg.runtime.move] peg.compile.expression :distance)
  ]
  if equalp :kind "turn [
    localmake "direction peg.node.field :statement "direction
    localmake "angle peg.node.field :statement "angle
    localmake "command "peg.runtime.turnright
    if equalp :direction "left [
      make "command "peg.runtime.turnleft
    ]
    output (sentence (list :command) peg.compile.angle :angle)
  ]
  if equalp :kind "pen [
    localmake "state peg.node.field :statement "state
    if equalp :state "down [output [pendown]]
    output [penup]
  ]
  if equalp :kind "repeat [
    localmake "count.node peg.node.field :statement "count
    localmake "count peg.compile.expression :count.node
    localmake "body peg.node.field :statement "body
    localmake "instructions peg.compile.instructions :body
    output (sentence [repeat] :count (list :instructions))
  ]
  if equalp :kind "for [
    localmake "variable peg.node.field :statement "variable
    localmake "start.node peg.node.field :statement "start
    localmake "end.node peg.node.field :statement "end
    localmake "start peg.compile.expression :start.node
    localmake "end peg.compile.expression :end.node
    localmake "body peg.node.field :statement "body
    output (list
      "for
      (list
        peg.variable.name :variable
        first :start
        first :end)
      peg.compile.instructions :body)
  ]
  if equalp :kind "if [output peg.compile.if :statement]
  if equalp :kind "set [
    localmake "name peg.node.field :statement "name
    localmake "value peg.node.field :statement "value
    output (sentence (list
      "make
      (word "" peg.variable.name :name))
      peg.compile.expression :value)
  ]
  if equalp :kind "change [
    localmake "name peg.node.field :statement "name
    localmake "value peg.node.field :statement "value
    output (sentence
      (list "make (word "" peg.variable.name :name)
        "sum peg.variable.reference :name)
      peg.compile.expression :value)
  ]
  if equalp :kind "report [
    localmake "value peg.node.field :statement "value
    output (sentence [output] peg.compile.expression :value)
  ]
  if equalp :kind "stop [output [stop]]
  if equalp :kind "say [
    localmake "value peg.node.field :statement "value
    output (sentence [print] peg.compile.expression :value)
  ]
  if equalp :kind "call [output peg.compile.call :statement]
  throw "error (sentence "UNSUPPORTED.STATEMENT :kind)
end

to peg.collect.locals :statements
  localmake "locals []
  localmake "remaining :statements
  while [not emptyp :remaining] [
    localmake "statement first :remaining
    localmake "kind item 2 :statement
    if or equalp :kind "set equalp :kind "change [
      localmake "name peg.variable.name peg.node.field :statement "name
      if not memberp :name :locals [make "locals lput :name :locals]
    ]
    if or equalp :kind "repeat equalp :kind "for [
      make "locals sentence :locals ~
        peg.collect.locals peg.node.field :statement "body
    ]
    if equalp :kind "if [
      make "locals sentence :locals ~
        peg.collect.locals peg.node.field :statement "thenBody
      make "locals sentence :locals ~
        peg.collect.locals peg.node.field :statement "elseBody
      localmake "branch.remaining peg.node.field :statement "elseIfs
      while [not emptyp :branch.remaining] [
        make "locals sentence :locals ~
          peg.collect.locals peg.node.field ~
            (first :branch.remaining) "body
        make "branch.remaining butfirst :branch.remaining
      ]
    ]
    make "remaining butfirst :remaining
  ]
  output remdup :locals
end

to peg.compile.definition :definition
  localmake "name peg.node.field :definition "name
  localmake "inputs peg.node.field :definition "inputs
  localmake "safe.inputs []
  localmake "remaining.inputs :inputs
  while [not emptyp :remaining.inputs] [
    make "safe.inputs lput ~
      peg.variable.name first :remaining.inputs :safe.inputs
    make "remaining.inputs butfirst :remaining.inputs
  ]
  localmake "body peg.node.field :definition "body
  localmake "compiled []
  localmake "remaining.locals peg.collect.locals :body
  while [not emptyp :remaining.locals] [
    localmake "local first :remaining.locals
    if not memberp :local :safe.inputs [
      make "compiled lput (list "local (word "" :local)) :compiled
    ]
    make "remaining.locals butfirst :remaining.locals
  ]
  make "compiled sentence :compiled peg.compile.block :body
  define (peg.procedure.name :name) fput :safe.inputs :compiled
end

to peg.runtime.move :distance
  peg.runtime.startgraphics
  forward :distance
  make "peg.x round (:peg.x + :distance * sin :peg.heading)
  make "peg.y round (:peg.y + :distance * cos :peg.heading)
  print (sentence "MOVE :distance [state:] ~
    (list :peg.x :peg.y :peg.heading))
  wait 0
end

to peg.runtime.turnright :angle
  peg.runtime.startgraphics
  right :angle
  make "peg.heading modulo (round (:peg.heading + :angle)) 360
  print (sentence "TURN :angle [state:] ~
    (list :peg.x :peg.y :peg.heading))
  wait 0
end

to peg.runtime.turnleft :angle
  peg.runtime.startgraphics
  left :angle
  make "peg.heading modulo (round (:peg.heading - :angle)) 360
  print (sentence "TURN (0 - :angle) [state:] ~
    (list :peg.x :peg.y :peg.heading))
  wait 0
end

to peg.runtime.startgraphics
  if :peg.graphics.started [stop]
  clearscreen
  pendown
  make "peg.graphics.started "true
end

to peg.execute.program :program
  textscreen
  make "peg.graphics.started "false
  localmake "peg.definitions :program
  localmake "remaining :program
  while [not emptyp :remaining] [
    localmake "item first :remaining
    if equalp item 2 :item "definition [
      peg.compile.definition :item
    ]
    make "remaining butfirst :remaining
  ]
  make "peg.x 0
  make "peg.y 0
  make "peg.heading 0
  make "remaining :program
  while [not emptyp :remaining] [
    localmake "item first :remaining
    if equalp item 2 :item "hatScript [
      run peg.compile.instructions peg.node.field :item "body
    ]
    make "remaining butfirst :remaining
  ]
  print (sentence "FINAL.STATE ~
    (list :peg.x :peg.y :peg.heading))
  output (list :peg.x :peg.y :peg.heading)
end

to peg.run :source
  localmake "peg.source lowercase :source
  localmake "peg.furthest 1
  localmake "result peg.match.rule "Program 1
  if equalp first :result "NO [
    print (sentence "PARSE.FAILED.AT :peg.furthest)
    output "false
  ]
  if not equalp (peg.result.position :result) ~
      ((count :peg.source) + 1) [
    print (sentence "PARSE.STOPPED.AT ~
      peg.result.position :result)
    output "false
  ]
  print [PARSE.OK]
  output peg.execute.program peg.result.value :result
end

to peg.runfile :filename
  openread :filename
  setread :filename
  localmake "source (word)
  while [not eofp] [
    make "source (word :source readrawline char 10)
  ]
  setread []
  close :filename
  ignore peg.run :source
end

to peg.readasvlines :filename
  openread :filename
  setread :filename
  localmake "lines []
  while [not eofp] [
    localmake "line readrawline
    if not listp :line [
      make "lines lput :line :lines
    ]
  ]
  setread []
  close :filename
  output :lines
end

to peg.words.join :words
  localmake "result (word)
  localmake "remaining :words
  while [not emptyp :remaining] [
    if not emptyp :result [
      make "result (word :result char 32)
    ]
    make "result (word :result first :remaining)
    make "remaining butfirst :remaining
  ]
  output :result
end

to peg.lines.source :lines
  localmake "result (word)
  localmake "remaining :lines
  while [not emptyp :remaining] [
    make "result (word :result first :remaining char 10)
    make "remaining butfirst :remaining
  ]
  output :result
end

to peg.asvbody
  output butfirst text "peg.asv.program
end

to peg.asvlines
  localmake "lines []
  localmake "remaining peg.asvbody
  while [not emptyp :remaining] [
    make "lines lput first first first :remaining :lines
    make "remaining butfirst :remaining
  ]
  output :lines
end

to peg.writeasvbuffer :filename :lines
  openwrite :filename
  setwrite :filename
  print [to peg.asv.program]
  localmake "remaining :lines
  while [not emptyp :remaining] [
    type (word char 32 char 32 char 91 char 124)
    localmake "line first :remaining
    localmake "index 1
    while [:index <= count :line] [
      localmake "character item :index :line
      if or [equalp ascii :character 92] ~
          [equalp ascii :character 124] [
        type char 92
      ]
      type :character
      make "index :index + 1
    ]
    print (word char 124 char 93)
    make "remaining butfirst :remaining
  ]
  print [end]
  setwrite []
  close :filename
end

to peg.installasv :lines
  localmake "buffer "peg.asv.edit.lg
  peg.writeasvbuffer :buffer :lines
  load :buffer
  erasefile :buffer
end

to peg.runasv
  ignore peg.run peg.lines.source peg.asvlines
end

to peg.writeasvlines :filename :lines
  openwrite :filename
  setwrite :filename
  localmake "remaining :lines
  while [not emptyp :remaining] [
    print first :remaining
    make "remaining butfirst :remaining
  ]
  setwrite []
  close :filename
end

to peg.editasv :filename
  localmake "buffer "peg.asv.edit.lg
  localmake "before peg.readasvlines :filename
  peg.writeasvbuffer :buffer :before
  editfile :buffer
  localmake "after peg.asvlines
  if not equalp :before :after [
    peg.writeasvlines :filename :after
  ]
  erasefile :buffer
  peg.runasv
end

to peg.loadasv :filename
  peg.installasv peg.readasvlines :filename
  peg.runasv
end

to peg.editgrammar
  edit (list :peg.grammar.procedures [] [])
end

print [ACCESSIBLE.SCRIPT.UCBLOGO.POC.READY]
print [peg.runfile "tests/asv-to-xml-valid.asv]
print [peg.editasv "tests/asv-to-xml-valid.asv]
print [peg.editgrammar]
`;
}

async function main(argv: string[]): Promise<void> {
  let grammarPath = defaultGrammarPath;
  let outputPath = defaultOutputPath;

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--grammar") {
      const value = argv[index + 1];
      if (value === undefined) {
        throw new Error("--grammar requires a path.");
      }
      grammarPath = resolve(repositoryRoot, value);
      index += 1;
    } else if (argument === "--out") {
      const value = argv[index + 1];
      if (value === undefined) {
        throw new Error("--out requires a path.");
      }
      outputPath = resolve(repositoryRoot, value);
      index += 1;
    } else {
      throw new Error(`Unknown argument: ${argument ?? ""}`);
    }
  }

  const grammarSource = await readFile(grammarPath, "utf8");
  const grammar = peggy.generate(grammarSource, {
    output: "ast",
    grammarSource: grammarPath,
  }) as GrammarAst;
  const generated = runtimeSource(grammar.rules);

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, generated, "utf8");
  process.stdout.write(
    `Wrote ${outputPath} from ${grammar.rules.length} Peggy rules.\n`,
  );
}

await main(process.argv.slice(2));
