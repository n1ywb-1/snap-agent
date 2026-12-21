# **PEG Grammar and Accessible Script Syntax Plan**

**Status:** Grammar Implementation Plan
**Date:** December 20, 2026

## Related documents

- [Repository overview](../README.md)
- [Implementation guide](../README-AGENT.md)
- [Program master plan](./Snap%20Accessibility%20Agent%20Program%20Master%20Plan.md)
- [Research study](../research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md)
- [Language specification](../docs/6.%20Snap!%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)
- [ASV roadmap](./Accessible%20Script%20View%20Roadmap.md)
- [Round-trip acceptance plan](./Full%20Script%20Round-Trip%20Acceptance%20Plan.md)
- [Human-centered evaluation plan](./Snap%20Accessibility%20Human-Centered%20Evaluation%20Plan.md)
- [Peggy-to-UCBLogo experiment plan](./Peggy-to-UCBLogo%20Experiment%20Plan.md)
- [Side-by-side Snap! comparison](../docs/asv-snap-comparison/README.md)

## Authority

The [language specification](../docs/6.%20Snap%21%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)
owns the intended v0.1 language contract.
[`grammar/accessible-script.pegjs`](../grammar/accessible-script.pegjs) owns the
exact syntax and AST values currently produced by Peggy. The fixtures in
`tests/` define current executable behavior. This document owns only grammar
implementation and conformance work; it must not silently become a competing
syntax specification.

## Purpose

This plan turns the Accessible Script View language-design discussion into a
testable PEG grammar. The
[research study](../research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md)
is authoritative for requirements. The
[agent delivery plan](./Accessible%20Script%20View%20Agent%20Delivery%20Plan.md)
is advisory and does not begin until the ASV gates pass; it is not authoritative for the
surface syntax.

The Accessible Script View remains a human-readable, editable projection beside
the authoritative Morphic block tree. It is not a new runtime and should not be
described as an intermediate representation.

## Decisions for the first executable prototype

1. Use Peggy, the maintained JavaScript successor to PEG.js, as the normative
   grammar tool. Peggy is declared as a development dependency.
2. Reserve `and` exclusively for Boolean conjunction.
3. Use Snap-like slot labels for custom inputs:
   - the first slot uses `of`, `in`, or `up to`;
   - subsequent slots use `with`.
4. Use `next` as the list-item separator.
5. Delimit text literals with `text` and `end text`.
6. Use explicit spoken block closers such as `end`; indentation remains visual
   decoration and has no syntactic meaning.
7. Prototype positional calls as the compact canonical form:
   - `draw square spiral of 100 with 10`
8. Permit a provisional named-input form:
   - `draw square spiral of size 100 with step 10`
9. Treat custom-block names and variable names as declarations known to the
   parser's symbol table. PEG handles local structure; semantic resolution handles
   longest matching block names and variables.
10. Parse call inputs as primaries rather than unrestricted expressions. This
    preserves the intended reading of
    `fibonacci of first plus fibonacci of second` as an addition of two calls.
    Bind complex call arguments to named variables first.

## Requirement constraints

The grammar must continue to satisfy the research study's core requirements:

- Lossless, deterministic mapping to and from the live Morphic block tree.
- Zero silent punctuation in program source.
- A small vocabulary aligned with Snap! block labels.
- A compact token budget suitable for small browser-hosted language models.
- Audible block, list, ring, call, and text boundaries.
- Deterministic reading without a separate pronunciation parser.
- Bounded prose rather than arbitrary English grammar.
- A path to localized keyword and numeral profiles without AST changes.

## PEG responsibilities

PEG is responsible for:

- ordered statement and expression alternatives;
- explicit line boundaries;
- keyword boundaries;
- `and`/`or` Boolean precedence;
- arithmetic and relation precedence;
- custom-call slot shape;
- list `next` separators;
- `text`/`end text` matching;
- block `end` matching.

PEG is not a substitute for semantic resolution. The parser must also maintain:

- active variable bindings;
- custom-block definitions and arity;
- custom-label phrase matching;
- variable-versus-literal identity;
- command-versus-reporter identity;
- diagnostic names for missing or repeated slots.

## Alternative syntax retained for evaluation

The positional and named slot forms intentionally describe the same AST.

```text
draw square spiral of 100 with 10
draw square spiral of size 100 with step 10
```

The positional form is canonical in the first prototype because the research
requirements strongly prioritize token efficiency. The named form is retained as
an accepted profile so Gate 0 can measure its usability and token cost. A
serializer must choose one form deterministically; it must not preserve arbitrary
input aliases as semantic differences.

An explicit `call`/`argument` profile remains possible for tutoring narration:

```text
call draw square spiral
    argument size is 100
    argument step is 10
end call
```

That form is deliberately outside the compact v0.1 grammar unless accessibility
testing demonstrates that its verbosity is justified.

## Text literal design

`text` is the literal prefix and `end text` is its audible closer:

```text
say text fizzbuzz end text for 1 seconds
```

This choice avoids relying on punctuation, indentation, or a reserved word such as
`and` or `for` appearing in the literal as an implicit terminator. `end text` is a
reserved two-word phrase and cannot appear as literal content in v0.1.

## Implementation work

1. Add an executable Peggy source under `grammar/`.
2. Compile the grammar through the declared Peggy development dependency.
3. Add valid and invalid Accessible Script View fixtures.
4. Verify:
   - the current showcase scripts;
   - `and` in Boolean expressions;
   - rejection of `and` as a call separator;
   - interpretation of `list 1 and 2 end` as one Boolean-valued item;
   - rejection of an unsupported item separator such as `also`;
   - `with` for additional call inputs;
   - `next` for list items;
   - `end text` for string boundaries;
   - missing `end` rejection;
   - call-input arithmetic binding.
5. Rewrite the specification's EBNF section as PEG and align its examples.
6. Record the planned Gate 0 checks from the research study:
   - round trips across at least 15 canonical Snap! scripts;
   - partial-edit integrity;
   - VoiceOver and NVDA walkthroughs;
   - direct XML token and generation comparisons.
7. Do not inherit the former agent plan's 15 ms parser target or 35% token
   threshold as gates. Measure parser cost, tokens, and direct-XML comparisons
   first; adopt thresholds only through an explicit decision record.

## Deferred Peggy-to-UCBLogo experiment

Lowering Peggy grammar data into a UCBLogo PEG runtime is a separate research
experiment, not a dependency for Accessible Script View delivery. Its detailed
scope and exit gates are maintained in the
[Peggy-to-UCBLogo Experiment Plan](./Peggy-to-UCBLogo%20Experiment%20Plan.md).
It must not begin on the core roadmap's critical path until the Snap! round-trip
and partial-edit gates are stable.

## Current ASV-to-Snap!-XML proof

The repository now has a first end-to-end proof for:

```text
when green flag clicked
    repeat 4
        move 100 steps
        right one quarter turn
    end
end
```

`scripts/accessible-script-to-xml.ts` compiles Peggy output into a `receiveGo`
script containing `doRepeat`, `forward`, and `turn` blocks inside the standard
project template. `npm test` verifies the AST, exact block order, nested script
shape, quarter-turn conversion to `90`, and successful completion of the existing
Jing/schema and semantic Snap! gate.

This proof now supports the bounded vocabulary used by the checked-in
Fibonacci, FizzBuzz, fractal-tree, proper-tail-calls, and square examples. The
grammar accepting other syntax does not claim that its XML lowering is ready.

## Completion criteria for this pass

- The PEG.js-compatible grammar compiles with Peggy.
- The valid fixture parses to completion.
- Invalid separator, literal, and block-boundary fixtures fail.
- The specification contains no contradictory EBNF grammar or stale `and` call
  syntax.
- Typed AST fixtures exist for every grammar production, not merely parser
  acceptance fixtures.
- String literals preserve trailing horizontal whitespace exactly.
- Named custom-call inputs are accepted as aliases while positional calls remain
  the canonical printer form.
- The plan and grammar are committed in the `snap-agent` submodule, and the host
  repository tracks that submodule revision.

<!-- Co-authored by GitHub Copilot. Scope: PEG grammar and accessible syntax planning. Model and reasoning-effort setting unavailable. Elapsed wall-clock time: 8m 27s (partial documentation-refactor interval). Energy (kWh) and CO2 unavailable. -->
