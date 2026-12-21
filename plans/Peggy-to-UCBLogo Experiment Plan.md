# **Peggy-to-UCBLogo Experiment Plan**

- **Status:** Deferred Experiment
- **Date:** December 20, 2026

## Purpose

Explore whether the Accessible Script View Peggy grammar can be lowered into a
compact `PegOp[]` stream and executed by a UCBLogo PEG virtual machine. This
experiment is not required to implement Accessible Script View in Snap! and is
not on the core roadmap critical path.

The experiment begins only after Snap!-to-ASV round trips, ASV-to-Snap! round
trips, partial-edit integrity, and accessibility verification are stable.

## Authority

- The
  [language specification](../docs/6.%20Snap%21%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)
  owns the intended language.
- [`grammar/accessible-script.pegjs`](../grammar/accessible-script.pegjs) is
  the parser baseline.
- Snap! and the live Morphic block tree remain the product runtime.
- UCBLogo is an experimental parser execution target, not a new Snap! backend.

## Proposed lowering

Use Peggy as the TypeScript-side grammar authority, then lower its parsed rule
representation into a compact `PegOp[]` stream for UCBLogo. Keep the executable
grammar separate from generated Logo data.

| Peggy construct | `PegOp` mapping |
| --- | --- |
| Ordered choice | `["ALT", ruleIds]` |
| Sequence | `["SEQ", ruleIds]` |
| Zero or more | `["STAR", ruleId]` |
| Optional and repetition sugar | Lower to `ALT`/`EPS` or `SEQ`/`STAR` |
| Positive and negative lookahead | `["AND", ruleId]` or `["NOT", ruleId]` |
| Text capture | `["CAP", ruleId]` |
| Rule call | `["CALL", ruleId]` |
| Literal | `["LIT", text]` |
| Character range | `["RANGE", low, high]` |
| AST boundary | `["NODE", tag, ruleId]` |

## First vertical slice

1. Lower `Program`, `HatScript`, `Block`, `MoveStatement`, `TurnStatement`,
   `SpokenFraction`, `RepeatStatement`, and `Number`.
2. Produce a golden AST for a green-flag/repeat/turtle script.
3. Implement `MOVE`, `TURN`, and `REPEAT`, including fraction-to-angle conversion
   and the UCBLogo yield tick.
4. Compare TypeScript and Logo parse results.
5. Add custom definitions, calls, rings, and higher-order expressions only after
   the first slice is stable.

## Risks to settle before implementation

- Define a Unicode/code-point policy for Logo words rather than copying Peggy
  character classes into byte-oriented operations.
- Resolve the interaction among `EOL`, indentation, and rules such as `ELSE`
  and `END` that currently consume horizontal whitespace.
- Generate reserved words from the same token table as multiword operators.
- Profile memoization for `[rule id, position]`, especially `CustomCall` followed
  by `VariableReference`.
- Verify literal capture around `end text` before lowering it into the runtime.
- Specify AST data and diagnostic representations independently from parser
  control flow.

## Exit criteria

- Peggy and the Logo runtime return equivalent ASTs for the declared slice.
- Invalid fixtures fail in both runtimes at corresponding boundaries.
- Performance and memory results are measured rather than assumed.
- No core Snap! delivery work depends on this experiment.
- A decision record either promotes the experiment into a maintained path or
  closes it with the evidence collected.

<!-- Co-authored by GitHub Copilot. Scope: Peggy-to-UCBLogo experiment planning. Model and reasoning-effort setting unavailable. Elapsed wall-clock time: 8m 27s (partial documentation-refactor interval). Energy (kWh) and CO2 unavailable. -->
