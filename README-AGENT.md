# Snap! Agent Implementation Guide

This is the implementation and command-line guide for the Snap! agent and
Accessible Script View proofs. For the repository overview, research status,
live demos, and program plan, start at [README.md](./README.md).

Snap! Agent is an experimental local tool for generating [Snap!](https://snap.berkeley.edu/)
projects from natural-language prompts. It sends prompts to an Ollama-hosted model, asks
for a single Snap! XML project, validates each candidate, and gives the model the
validation diagnostics for another attempt when necessary.

Only a candidate that passes both schema and semantic validation is written to the output
file.

## How it works

1. `scripts/snap-agent.ts` starts an interactive prompt and sends the conversation to
   Ollama's `/api/generate` endpoint.
2. The system prompt includes the Snap! RELAX NG schema, selector manifest, and a minimal
   Snap! XML template.
3. The model's response is reduced to the `<project>...</project>` document.
4. `scripts/snap-gate.ts` runs two validation passes:
   - Jing validates the XML against `snap.rnc`.
   - The semantic validator checks selector names, scope, block kinds, input arity,
     variables, custom blocks, boolean values, and media references against
     `snap-10.manifest.json`.
5. Failed candidates are followed by repair prompts. The agent stops after the configured
   number of retries and preserves the last accepted output file.

Ollama context is retained for the interactive session, so follow-up prompts can refer to
the project generated earlier.

## Program planning

The
[Snap Accessibility Agent Program Master Plan](./plans/Snap%20Accessibility%20Agent%20Program%20Master%20Plan.md)
is the top-level entry point for the research, Accessible Script View, codec,
accessibility evaluation, Snap! integration, and tutoring-agent work. The
[Human-Centered Evaluation Plan](./plans/Snap%20Accessibility%20Human-Centered%20Evaluation%20Plan.md)
defines participant involvement and the evidence required before agent
integration.

## Related documents

- [Repository overview](./README.md)
- [Executive summary](./docs/snapscript-executive-summary.md)
- [Research study](./research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md)
- [Language specification](./docs/6.%20Snap!%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)
- [ASV roadmap](./plans/Accessible%20Script%20View%20Roadmap.md)
- [Round-trip acceptance plan](./plans/Full%20Script%20Round-Trip%20Acceptance%20Plan.md)
- [Agent architecture and MVP plan](./plans/Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md)
- [Agent delivery plan](./plans/Accessible%20Script%20View%20Agent%20Delivery%20Plan.md)
- [ASV/Snap! visual comparison](./docs/asv-snap-comparison/README.md)

## Prerequisites

- Node.js 26 (the checked-in `.node_version` selects 26.15.1)
- npm
- [Ollama](https://ollama.com/) running locally or at another configured URL
- Jing available on `PATH` for RELAX NG Compact Syntax validation
- The `qwen2.5-coder:1.5b` Ollama model, or another model supplied with `--model`
- Optional: Trang, only when regenerating `snap.rnc` from XML examples

Run commands from the `snap-agent` directory because several defaults use relative paths.

Install the Node dependencies:

```sh
npm install
```

Download and run the default model:

```sh
ollama pull qwen2.5-coder:1.5b
ollama serve
```

Keep Ollama running in a separate terminal while using the agent.

## Generate a project

Start the interactive agent with the package defaults:

```sh
npm run snap-agent
```

At the prompt, describe the project to create:

```text
snap> Draw a square and return the sprite to its starting position.
```

The generated model stream is shown on standard error while validation runs. A successful
candidate is written to `generated-project.xml` and can be imported into Snap!.

Interactive commands:

| Command | Effect |
| --- | --- |
| `/show` | Print the last accepted output file. |
| `/reset` | Clear the Ollama conversation context. |
| `/quit` or `/exit` | Leave the interactive agent. |

## Agent options

You can run the script directly to override the defaults:

```sh
node scripts/snap-agent.ts \
  --model qwen2.5-coder:1.5b \
  --ollama http://127.0.0.1:11434 \
  --schema snap.rnc \
  --template template.xml \
  --manifest snap-10.manifest.json \
  --jing jing \
  --retries 3 \
  --out generated-project.xml
```

Available options:

| Option | Default | Purpose |
| --- | --- | --- |
| `--ollama <url>` | `http://127.0.0.1:11434` | Ollama base URL. |
| `--model <name>` | `qwen2.5-coder:1.5b` | Ollama model to use. |
| `--think` / `--nothink` | Disabled | Toggle the model's Ollama `think` request field. |
| `--schema <path>` | `snap.rnc` | RELAX NG Compact Syntax schema. |
| `--template <path>` | `template.xml` | XML skeleton included in the model prompt. |
| `--manifest <path>` | `snap-10.manifest.json` | Selector metadata used by prompting and semantic checks. |
| `--jing <bin>` | `jing` | Jing executable or path. |
| `--gate <path>` | `scripts/snap-gate.ts` | Gate script invoked for each candidate. |
| `--retries <n>` | `3` | Number of repair attempts after the initial generation. |
| `--out <path>` | `generated-project.xml` | Destination for an accepted project. |

`--retries 0` performs one generation attempt with no repair.

## Compile Accessible Script View to Snap! XML

Compile a supported Accessible Script View source file:

```sh
npm run asv-to-xml -- tests/asv-to-xml-valid.asv
```

Write the generated project directly to a file:

```sh
npm run asv-to-xml -- \
  tests/asv-to-xml-valid.asv \
  --out generated-project.xml
```

Run the parser, XML structure, and existing Snap! gate proof together:

```sh
npm run test:snap-gate
npm test
```

The current proof lowers pen state, numeric and expression-valued repeat,
move, turn, custom command and
reporter definitions, calls, conditions, `for`, assignments, arithmetic,
comparisons, `say`, `report`, and `stop this script`. The checked-in Fibonacci,
FizzBuzz, fractal-tree, proper-tail-calls, and square examples all generate
schema- and semantic-gate-valid Snap! projects. This remains a bounded
proof, not a complete 125-selector or lossless round-trip implementation.

## Run Accessible Script View as pure UCBLogo

Generate an editable Logo interpreter from the Peggy grammar:

```sh
npm run generate:ucblogo
```

This writes `generated/accessible-script-ucblogo.lg`. The file contains one
generated `peg.rule.*` procedure per Peggy rule and a compact pure-Logo PEG
matcher and evaluator.
The executable POC supports green-flag scripts, custom definitions and calls,
conditions, local variables, arithmetic, `for`, `repeat`, text output, `stop`,
`report`, `move`, `turn`, and spoken turn fractions.

Load the generated file in UCBLogo and run the sample:

```logo
peg.runfile "tests/asv-to-xml-valid.asv
```

To edit the ASV program with UCBLogo's normal editor and run it when the editor
closes:

```logo
peg.editasv "tests/asv-to-xml-valid.asv
```

This creates a temporary Logo buffer containing the ASV file as
`peg.asv.program`: one vbarred ASV string per line. UCBLogo's normal `editfile`
flow edits that valid Logo buffer, writes changed ASV back to the original
file, removes the buffer, and then parses and runs the edited program. Use
`peg.loadasv` for load-and-run without opening the editor. Do not use `editfile`
directly on an ASV file: `editfile` reloads its result as Logo source.

Open just the generated grammar rules in UCBLogo's configured editor:

```logo
peg.editgrammar
```

For example, edit `peg.rule.MoveStatement`, `peg.rule.TurnStatement`, or
`peg.rule.RepeatStatement`; exit the editor to reload those definitions. The
plain `edall` command continues to edit the complete generated workspace.
Editor changes remain in the live Logo workspace. Save the resulting workspace
when you want to keep it; regenerating with `npm run generate:ucblogo` replaces
those generated definitions from the Peggy source.

In the terminal build, parsing status, each move and turn, and final simulated
turtle state are printed. For the checked-in sample, the final state is
`[0 0 0]`. Graphical UCBLogo sessions also draw the native turtle motion.

The generated compiler lowers ASV custom definitions to native UCBLogo
procedures. That gives recursive calls, conditionals, variables, arithmetic,
`for`, `say`, `stop`, and proper tail calls without adding a second Lisp-style
runtime.

Runnable examples:

| Example | Demonstrates |
| --- | --- |
| `examples/fibonacci.asv` | Recursive reporter; prints `55` for Fibonacci 10. |
| `examples/fizzbuzz.asv` | Definitions, loops, `if`/`else if`, text, and arithmetic. |
| `examples/fractal-tree.asv` | Recursive binary tree, real turtle motion, and state restoration. |
| `examples/proper-tail-calls.asv` | 50,000 tail-recursive calls; prints `0`. |

Run one with:

```logo
peg.runfile "examples/fibonacci.asv
```

Turtle commands compile to native UCBLogo `forward`, `left`, and `right`.
In a graphical UCBLogo session, the drawing appears normally. The non-graphical
terminal build still calls those primitives and additionally mirrors position
and heading as text so the same programs remain testable.

To test the generated interpreter from this workspace:

```sh
npm run test:ucblogo
```

Set `UCBLOGO`, `LOGOLIB`, and `LOGOHELP` when those resources are installed
outside the surrounding `ucblogo-copilot` worktree.

## Validate a project separately

Validate a file and print human-readable diagnostics:

```sh
node scripts/snap-gate.ts \
  --schema snap.rnc \
  --manifest snap-10.manifest.json \
  generated-project.xml
```

Validate XML from standard input:

```sh
node scripts/snap-gate.ts \
  --schema snap.rnc \
  --manifest snap-10.manifest.json \
  -
```

Without a file argument, the gate reads XML from standard input.
The explicit `-` argument also selects standard input:

```sh
cat generated-project.xml | node scripts/snap-gate.ts \
  --schema snap.rnc \
  --manifest snap-10.manifest.json \
  --json \
  -
```

Use `--json` to emit structured diagnostics:

```sh
node scripts/snap-gate.ts \
  --schema snap.rnc \
  --manifest snap-10.manifest.json \
  --json \
  generated-project.xml
```

Semantic warnings do not fail the gate by default. Add `--strict-warnings` when every
warning should be treated as a failure.

The gate uses these exit codes:

| Code | Meaning |
| --- | --- |
| `0` | Syntax and semantic validation passed. |
| `1` | Argument or gate runtime error. |
| `2` | Jing/schema validation failed. |
| `3` | XML parsing, semantic validation, or strict warning validation failed. |
| `4` | Both syntax and semantic validation failed. |

## Regenerate project metadata

Extract selector metadata from Snap! JavaScript and/or saved Snap! XML:

```sh
node scripts/extract-snap-manifest.ts \
  --version 10.x \
  --out snap-10.manifest.json \
  --provenance \
  ../Snap/src/objects.js \
  ../Snap/src/blocks.js \
  examples/
```

The extractor recursively accepts `.js` and `.xml` files or directories. It records
selectors, observed scopes, inferred kinds, and input arity ranges with a conservative
upper bound. `--provenance` adds source observations to each selector.

Rebuild the RELAX NG schema from the checked-in XML examples:

```sh
npm run distill-xml-schema
```

This command requires Trang and replaces `snap.rnc`.

## Repository layout

| Path | Purpose |
| --- | --- |
| `scripts/snap-agent.ts` | Interactive Ollama client, XML extraction, repair loop, and output writer. |
| `scripts/snap-gate.ts` | Jing schema validation, XML parsing, and semantic diagnostics. |
| `scripts/extract-snap-manifest.ts` | Manifest generator for Snap! selectors. |
| `scripts/accessible-script-to-xml.ts` | First supported Accessible Script View-to-Snap! XML compiler slice. |
| `grammar/accessible-script.pegjs` | Executable Peggy grammar and initial AST actions. |
| `snap.rnc` | RELAX NG Compact Syntax schema. |
| `snap-10.manifest.json` | Checked-in selector manifest used by the gate and agent. |
| `template.xml` | Minimal project included in the model's system prompt. |
| `examples/` | Snap! XML examples used for schema and manifest work. |
| `corpus/` | Additional saved Snap! projects for local experiments. |
| `tests/` | Grammar and Accessible Script View-to-XML fixtures. |
| `generated-project.xml` | Last accepted generated project; overwritten only on success. |

## Accessible Script View document hierarchy

| Document | Authority |
| --- | --- |
| [`research/2. Research Study_ Accessible Script View (Logo-Style) for Snap! (1).md`](./research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md) | Canonical requirements and research evidence. |
| [`docs/6. Snap! Script Language Specification_ Accessible Script View.md`](./docs/6.%20Snap%21%20Script%20Language%20Specification_%20Accessible%20Script%20View.md) | Intended v0.1 language contract. |
| [`grammar/accessible-script.pegjs`](./grammar/accessible-script.pegjs) | Syntax and AST values accepted by the current Peggy parser. |
| [`tests/`](./tests/) | Executable implementation evidence. |
| [`plans/Accessible Script View Roadmap.md`](./plans/Accessible%20Script%20View%20Roadmap.md) | Approved sequencing and exit gates. |
| [`plans/Full Script Round-Trip Acceptance Plan.md`](./plans/Full%20Script%20Round-Trip%20Acceptance%20Plan.md) | Detailed XML/ASV codec acceptance work. |
| [`plans/PEG Grammar and Accessible Script Syntax Plan.md`](./plans/PEG%20Grammar%20and%20Accessible%20Script%20Syntax%20Plan.md) | Grammar implementation and conformance work. |
| [`plans/Accessible Script View Agent Delivery Plan.md`](./plans/Accessible%20Script%20View%20Agent%20Delivery%20Plan.md) | Post-ASV tutoring-agent delivery. |
| [`plans/Snap Tutoring Agent Architecture and MVP Plan.md`](./plans/Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md) | Agent architecture, Snap! integration, transactional editing, providers, UI, and MVP. |
| [`plans/Peggy-to-UCBLogo Experiment Plan.md`](./plans/Peggy-to-UCBLogo%20Experiment%20Plan.md) | Optional, non-gating parser-runtime experiment. |

Grammar acceptance, typed AST support, XML lowering, XML-to-ASV printing, and
live Morphic adaptation are separate conformance levels. A syntax fixture does
not imply compiler or round-trip support.

## Troubleshooting

- **Ollama cannot be reached:** confirm `ollama serve` is running and that `--ollama`
  includes its actual base URL.
- **The model does not exist:** run `ollama pull <model>` with the value supplied to
  `--model`.
- **Jing is not found:** install Jing or pass its executable path with `--jing`.
- **Input paths cannot be read:** run from the `snap-agent` directory, or pass absolute paths.
- **Generation repeatedly fails:** inspect the gate diagnostics printed for each attempt,
  then adjust the prompt, selector manifest, schema, or template.
- **A failed run did not replace the output:** this is intentional. `generated-project.xml`
  represents the last accepted project rather than the latest invalid candidate.

## Development status

This is an experimental prototype. The semantic gate provides useful checks but is not a
complete specification of Snap! project behavior. Always import and inspect generated XML
in Snap! before relying on a project.

<!-- Co-authored by GitHub Copilot. Model and reasoning-effort setting unavailable. Scope: README and Accessible Script View planning expansion. Elapsed wall-clock time: 9m 54s across two measured documentation intervals. Energy (kWh) and CO2: unavailable; no measured data or defensible estimation inputs available. -->
