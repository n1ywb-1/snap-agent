# **Accessible Script View Roadmap**

**Status:** Approved Roadmap  
**Date:** December 20, 2026

## Related documents

- [Repository overview](../README.md)
- [Implementation guide](../README-AGENT.md)
- [Executive summary](../docs/snapscript-executive-summary.md)
- [Program master plan](./Snap%20Accessibility%20Agent%20Program%20Master%20Plan.md)
- [Research study](../research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md)
- [Language specification](../docs/6.%20Snap!%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)
- [Round-trip acceptance plan](./Full%20Script%20Round-Trip%20Acceptance%20Plan.md)
- [Human-centered evaluation plan](./Snap%20Accessibility%20Human-Centered%20Evaluation%20Plan.md)
- [Agent architecture and MVP plan](./Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md)
- [Agent delivery plan](./Accessible%20Script%20View%20Agent%20Delivery%20Plan.md)
- [Side-by-side Snap! comparison](../docs/asv-snap-comparison/README.md)

## Authority and resolved decisions

The [research study](../research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md)
owns requirements and evidence except for its illustrative code examples. The
[language specification](../docs/6.%20Snap%21%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)
and executable Peggy grammar supersede those examples and own the intended v0.1
contract and current parser behavior respectively. This document owns sequence,
dependencies, and gates.

The following earlier ambiguities are resolved for planning:

- **Accessible Script View** is the internal project term.
- ASV is a textual projection beside the authoritative Morphic tree, not an
  intermediate representation or alternate runtime.
- The full 29-project corpus is the release corpus. The research study's 15
  canonical scripts are a minimum feasibility sample, not a weaker acceptance
  target.
- A deterministic sidecar may preserve XML and Morphic metadata that is not yet
  editable ASV syntax.
- Positional custom calls, standard numeric rendering, and degree-based angles
  form the default canonical printer profile. Other accepted forms are aliases
  or explicit surface profiles.
- The former 15 ms parser target and 35% token threshold from the agent delivery
  plan are not approved go/no-go thresholds. Token and partial-edit comparisons
  must be measured against direct XML before thresholds are adopted.
- Peggy-to-UCBLogo lowering is an optional experiment, not a dependency for
  Snap! ASV delivery.

## Current baseline — completed

- Peggy grammar established.
- `and` reserved for Boolean conjunction.
- Initial Peggy AST actions implemented for the supported POC slice.
- Accessible Script View-to-Snap!-XML proof works for:
  - green-flag hats;
  - repeat;
  - move;
  - right and left turns;
  - pen down and pen up;
  - degree and spoken-turn inputs.
- ASV-to-XML proof additionally handles the checked-in examples' custom command
  and reporter definitions, calls, conditions, `for`, assignments, arithmetic,
  comparisons, `say`, `report`, and `stop this script`.
- The five bundled examples (Fibonacci, FizzBuzz, fractal tree, proper
  tail calls, and square) pass schema and semantic validation and load into
  Snap! 12.4.6 with their expected custom blocks and green-flag scripts.
- Generated XML passes:
  - Jing/schema validation;
  - semantic gate validation.
- Exact selector-tree and quarter-turn conversion tests pass.

## Phase 1 — Round-trip infrastructure

**Goal:** Convert arbitrary executable Snap! XML into an inspectable semantic AST
without losing metadata.

Deliverables:

- typed XML/AST node model;
- deterministic script AST;
- sidecar metadata for IDs, refs, list identity, media IDs, comment/script
  geometry, and custom-block metadata;
- DOM comparison utility;
- corpus inventory and unsupported-selector reporter;
- frozen list of all 29 example projects;
- diagnostic paths for every failure.

Exit gate:

- Every executable XML node can be represented by an AST node, generic node, or
  metadata record.
- No input silently disappears.
- XML can be parsed even when ASV rendering is not yet idiomatic.

## Phase 2 — Generic lossless block graph

**Goal:** Achieve lossless structure before designing all 125 spoken selector
phrases.

Deliverables:

- bounded generic spoken fallback for any block;
- generic reporters, predicates, hats, commands, and custom blocks;
- C-slot scripts;
- text, number, Boolean, option, and color literals;
- lists and nested lists;
- variables and refs;
- comments;
- custom-definition skeletons.

Sidecar data restores IDs, geometry, category/type, custom metadata, original
selector spelling, and media references.

Example fallback:

```text
block selector doSomething
    argument ...
end block
```

Exit gate:

- XML-only graph round trips pass for all executable content.
- Unsupported nodes are explicitly reported, never dropped.
- Unknown selectors fail loudly.

## Phase 3 — Canonical spoken vocabulary

**Goal:** Replace generic block forms with bounded, readable Snap!-aligned syntax.

Coverage:

- motion and drawing;
- looks and costume changes;
- events and broadcasts;
- sensing and input;
- control structures;
- variable mutation;
- list creation and mutation;
- arithmetic and comparison;
- Boolean operations;
- text operations;
- sound;
- cloning;
- procedural and higher-order blocks.

Language invariants:

- `and` means Boolean conjunction only.
- Custom inputs use `of`, then `with`.
- Lists use `next`.
- Text uses `text ... end text`.
- Operators remain spoken words.
- No indentation-dependent semantics.
- No silent punctuation.

Deliverables:

- selector catalog with canonical ASV phrase;
- exact arity and slot types;
- parser/printer coverage for all 125 observed selectors;
- generated reserved-word table;
- round-trip fixture for each selector.

Exit gate:

- All 125 observed selectors have canonical ASV.
- The generic fallback is not required for any acceptance-corpus selector.

## Phase 4 — Custom blocks, rings, and closures

**Goal:** Support the difficult semantic structures present in real Snap!
programs.

Deliverables:

- support for all 94 observed custom signatures;
- command, reporter, and predicate definitions;
- global and sprite-local scope;
- deterministic longest custom-label matching;
- arity and named-slot validation;
- parameter and variable scope;
- `reifyScript`, `reifyReporter`, and `reifyPredicate`;
- autolambdas;
- higher-order calls;
- contexts, receivers, origins, and refs;
- recursive custom blocks.

Exit gate:

- Every custom definition and invocation in the corpus round-trips.
- Custom names parse deterministically.
- Reporter-versus-command slot errors are precise.

## Phase 5 — Accessible Script View byte-stability gate

For every project:

```text
canonicalScript1 = xmlToScript(originalXml)
canonicalScript2 = xmlToScript(scriptToXml(canonicalScript1))

canonicalScript1 == canonicalScript2
```

Required properties:

- stable line endings;
- stable indentation;
- stable block phrase ordering;
- stable parameter ordering;
- stable literal rendering;
- stable comment placement;
- stable localized/profile selection;
- stable treatment of aliases.

The acceptance runner must report:

- project;
- scope;
- script index;
- block path;
- first changed line;
- first changed AST node.

Exit gate:

- Canonical script equality for all 29 example projects.
- Repeated conversions produce no textual drift.

## Phase 6 — XML DOM-equivalence gate

For every project:

```text
roundTrippedXml = scriptToXml(xmlToScript(originalXml))
```

Compare:

- element names and order;
- attributes and values;
- text values;
- child count and order;
- empty/populated distinctions;
- IDs and references;
- list aliasing;
- custom-definition metadata.

Exclude source-byte differences such as attribute ordering, quote style, original
whitespace, self-closing style, and entity spelling.

Every round-tripped project must pass:

- Jing schema validation;
- semantic selector validation;
- custom-block resolution;
- variable-scope checks;
- arity checks;
- warning policy.

Exit gate:

- All 29 projects pass DOM equality.
- All 29 generated projects pass the Snap! validation gate.
- No exclusions remain.

## Phase 7 — Partial-edit integrity

The round-trip gate proves preservation. This phase proves reliable editing.

Test one-construct patches and verify:

- adjacent blocks unchanged;
- nesting preserved;
- no orphan nodes;
- IDs and refs remain valid;
- variables remain scoped;
- custom calls still resolve;
- unrelated project content does not move.

Required edit families:

- change numeric inputs;
- replace reporters;
- insert statements;
- remove control blocks;
- rename variables;
- rename custom parameters;
- alter list elements;
- replace ring bodies.

Exit gate:

- Targeted edits are deterministic across the corpus.
- No silent adjacent mutation occurs.

## Phase 8 — Accessible and spoken verification

Confirm that the language satisfies its original accessibility purpose.

Tasks:

- VoiceOver walkthroughs;
- NVDA walkthroughs;
- keyboard-only navigation;
- voice-input trials;
- spoken literal/keyword collision tests;
- variable-versus-literal distinction;
- localized numeral rendering;
- turns-versus-degrees checks;
- screen-reader pronunciation checks;
- low-verbosity versus high-clarity profile testing.

Exit gate:

- Spoken source conveys the same structure as the AST.
- No silent semantic punctuation remains.
- Learners can review proposed edits without consulting XML.

## Phase 9 — Live Morphic equivalence and research Gate 0

Prove that the XML/ASV codec results hold when attached to the real browser
runtime:

- apply ASV changes to the live Morphic block tree;
- compare semantic block structure, scope, refs, comments, and metadata;
- execute representative scripts before and after conversion;
- verify stepping, halting, errors, and side effects;
- test partial edits against adjacent live blocks;
- compare ASV with direct XML on tokens, generation validity, and partial-edit
  reliability;
- record qualitative screen-reader results from Phase 8.

This phase satisfies the canonical research study's remaining Gate 0 evidence.
The 15-script research sample is the minimum feasibility sample; the 29-project
corpus remains the release gate.

Exit gate:

- Live Morphic semantics and preserved metadata match the source project.
- ASV shows a measured, justified benefit over direct XML for the intended use.
- No unsupported parser target is masking Snap! codec defects.
- Stakeholders explicitly approve continuation into agent integration.

The separately maintained
[Peggy-to-UCBLogo Experiment Plan](./Peggy-to-UCBLogo%20Experiment%20Plan.md)
may run only as a non-gating research track after this evidence is available.

## Phase 10 — Agent integration

Use the proven view as the tutoring agent's editable source:

- partial-script generation;
- validated patch proposals;
- accept, reject, and step-through controls;
- XML regeneration;
- automatic gate execution;
- error diagnostics and repair loops;
- audited semantic diffs;
- compare token efficiency and repair success with the direct-XML baseline.

The concrete architecture, provider abstraction, Snap! bridge, proposal
protocol, transaction behavior, accessible review UI, and MVP stages are
specified in the
[Snap! Tutoring Agent Architecture and MVP Plan](./Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md).

Exit gate:

- Agent edits survive script, XML, and live Morphic equality checks.
- Invalid generations are rejected without modifying the project.

## Phase 11 — Full project authoring

Extend beyond executable scripts:

- costumes and sounds;
- thumbnails;
- watcher state;
- stage and sprite attributes;
- scene structure;
- project notes;
- media references;
- project-level metadata.

At this point Accessible Script View may become a complete project projection
rather than an executable-script view.

## Final acceptance commands

```sh
npm test
npm run test:roundtrip
```

The non-negotiable result is:

```text
29 / 29 XML projects:
  XML DOM == round-tripped XML DOM
  canonical script == round-tripped canonical script
  schema gate == pass
  semantic gate == pass
```

Before agent integration, the browser suite must additionally report:

```text
live Morphic equivalence == pass
partial-edit integrity == pass
screen-reader verification == pass
direct-XML comparative result == recorded
```

The detailed acceptance design is maintained in
[Full Script Round-Trip Acceptance Plan](./Full%20Script%20Round-Trip%20Acceptance%20Plan.md).

<!-- Co-authored by GitHub Copilot. Scope: Accessible Script View roadmap and agent-architecture integration. Model and reasoning-effort setting unavailable. Elapsed wall-clock time: 9m 54s across two measured documentation intervals. Energy (kWh) and CO2 unavailable. -->
