# **Full Script Round-Trip Acceptance Plan**

**Status:** Detailed Codec Acceptance Plan
**Date:** December 20, 2026

## Related documents

- [Repository overview](../README.md)
- [Implementation guide](../README-AGENT.md)
- [Program master plan](./Snap%20Accessibility%20Agent%20Program%20Master%20Plan.md)
- [Research study](../research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md)
- [Language specification](../docs/6.%20Snap!%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)
- [ASV roadmap](./Accessible%20Script%20View%20Roadmap.md)
- [PEG grammar and syntax plan](./PEG%20Grammar%20and%20Accessible%20Script%20Syntax%20Plan.md)
- [Human-centered evaluation plan](./Snap%20Accessibility%20Human-Centered%20Evaluation%20Plan.md)
- [Agent architecture and MVP plan](./Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md)
- [Side-by-side Snap! comparison](../docs/asv-snap-comparison/README.md)

## Authority

The [language specification](../docs/6.%20Snap%21%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)
owns the intended ASV contract, and the
[roadmap](./Accessible%20Script%20View%20Roadmap.md) owns sequencing and
product gates. This document expands the roadmap's codec implementation and
acceptance phases. It does not define language syntax, replace live-browser
testing, or make XML the runtime source of truth.

## Purpose

Prove that every XML project in `examples/` can pass through:

```text
XML -> Accessible Script View -> XML -> Accessible Script View
```

with both of these identities:

```text
xml DOM  == round-tripped xml DOM
script text == round-tripped script text
```

This is the codec-preservation gate for the executable script view. It must pass
before agent editing begins, but it is not sufficient proof of live Morphic,
runtime, or accessibility equivalence.

## Scope decision

The codec acceptance scope covers executable project content:

- stage and sprite scripts;
- block definitions;
- custom block calls;
- variables and variable references;
- literals, Boolean values, dropdown options, and colors;
- nested blocks and C-slot scripts;
- lists and list identity;
- rings, autolambdas, closures, and contexts;
- refs and executable media references;
- script comments.

Codec acceptance does not yet make the following independently editable in Accessible
Script View:

- project notes and thumbnail data;
- stage/sprite costumes and sounds not referenced by executable semantics;
- watcher geometry and display state;
- stage, sprite, and script canvas coordinates;
- scene selection and project chrome.

Those values remain in a preservation sidecar for the round trip. Full
project-level authoring remains a later phase.

## Equality definitions

### XML equality

Compare parsed XML DOM structure rather than source bytes:

- element names and order;
- attribute names and values;
- element text and CDATA-equivalent text values;
- child order and multiplicity;
- empty versus populated content.

Attribute order, quote style, source indentation, entity spelling, and
self-closing spelling are intentionally excluded. This permits canonical
serialization while retaining the exact XML information model.

### Accessible Script View equality

The first XML-to-script conversion chooses one deterministic canonical printer.
The acceptance cycle then requires:

```text
canonicalScript = xmlToScript(xml)
roundTrippedScript = xmlToScript(scriptToXml(canonicalScript))
canonicalScript === roundTrippedScript
```

Canonical ASV text is byte-for-byte stable.

## Corpus evidence

The initial inventory covers all 29 files in `examples/`:

- 1,593 executable scripts;
- 6,921 block nodes;
- 125 distinct selectors;
- 94 distinct custom block signatures;
- 1,042 variable references with 239 distinct names;
- 5,120 literal slots;
- 2,426 list nodes;
- 474 option nodes;
- 293 Boolean nodes;
- 494 refs;
- 42 comments.

The manifest inventory observes 125 selectors, but observing a selector is not
ASV support. The current executable Peggy grammar contains syntax for a
showcase vocabulary, while the ASV-to-XML compiler currently lowers only the
`receiveGo`, `doRepeat`, `forward`, `turn`, and `turnLeft` cases represented by
the narrow POC tests. Selector support must therefore be counted separately for:

1. grammar acceptance;
2. typed semantic AST construction;
3. ASV-to-XML lowering;
4. XML-to-ASV printing;
5. live Morphic adaptation.

The deepest executable nesting observed is 25 levels, and the largest script
contains 510 blocks.

## Architecture

Use three representations:

1. **Typed semantic AST**
   - top-level hats and standalone executable stacks;
   - command and reporter nodes;
   - custom definition and invocation nodes;
   - variable and scoped-name references;
   - literals, lists, options, refs, rings, and contexts.
2. **Round-trip metadata sidecar**
   - stable XML IDs;
   - script and comment geometry;
   - custom definition metadata;
   - list identity and `struct`;
   - media IDs and receiver/origin refs;
   - original selector spelling where localization or aliases matter;
   - project envelope not yet represented in ASV.
3. **Canonical textual surface**
   - bounded, spoken syntax for semantic AST nodes;
   - a deterministic printer;
   - no indentation-dependent semantics;
   - one keyword role per construct.

The sidecar must be attached to the canonical script in a representation that is
itself deterministic and lossless. The preferred first implementation is a
separate JSON file or companion in-memory object, not silent source comments.
That preserves zero-punctuation source while the compiler has enough information
to reconstruct the XML information model.

## Major work streams

### 1. XML semantic model

Define TypeScript discriminated unions for:

- project envelope and owner scopes;
- top-level script stacks;
- custom definitions;
- statements;
- expressions and reporters;
- predicates;
- literal and option slots;
- variables;
- lists and refs;
- rings, autolambdas, and contexts;
- comments and metadata records.

Add a DOM parser that preserves:

- attribute values;
- child order;
- IDs and refs;
- unknown executable shapes;
- source path diagnostics.

### 2. Selector catalog

Replace the manifest's current coarse selector metadata with enough information to
print and reconstruct each observed selector:

- command/reporter/predicate/hat kind;
- exact input count;
- slot kinds;
- canonical ASV phrase;
- whether the phrase is inherited from a Snap! block label;
- optional sidecar-only attributes.

Start from the 125 selectors observed in the acceptance corpus. Unknown selectors
must fail loudly rather than degrade to a lossy generic representation.

### 3. ASV printer

Implement deterministic printing for:

- event hats;
- standard blocks by selector;
- control blocks and nested C-slots;
- custom definitions and calls;
- arithmetic, comparison, and Boolean expressions;
- lists, rings, higher-order calls;
- text/number/Boolean/color/option literals;
- variable and ref access;
- comments.

Choose one canonical name/slot syntax for custom blocks. The first prototype
should continue to use `and` only for Boolean conjunction, `with` for additional
custom inputs, `next` for list items, and `end text` for literals.

### 4. ASV parser and AST compiler

Expand Peggy semantic actions until all phase-2 semantic nodes are produced.
Semantic resolution must:

- recognize active custom definitions and longest block names;
- validate command/reporter slot expectations;
- validate custom arity and named slots;
- resolve variable scope;
- reject ambiguous `and`, `with`, and `next` uses;
- preserve IDs and refs through metadata lookup.

### 5. XML emitter

Implement XML emission from the semantic AST plus sidecar:

- preserve DOM node order;
- preserve all attributes and text;
- preserve list/ref aliasing;
- preserve custom definition metadata;
- preserve comment attachment;
- restore the original project envelope unchanged;
- emit a complete schema-valid Snap! project.

### 6. Corpus acceptance runner

Add a focused acceptance command:

```sh
npm run test:roundtrip
```

For each `examples/*.xml`, the runner must:

1. parse and validate the original XML;
2. split the executable semantic AST and preservation sidecar;
3. emit canonical Accessible Script View;
4. parse that text back to the semantic AST;
5. assert canonical script text equality;
6. emit XML using the preserved envelope/metadata;
7. compare DOM trees structurally;
8. run the existing Jing/schema and semantic gate on the emitted XML.

Failures must identify:

- project filename;
- owner scope;
- script or definition index;
- unsupported selector/tag;
- failing AST path;
- first DOM difference;
- canonical ASV excerpt.

## Staged implementation

These stages expand Roadmap phases 1 through 6. They are implementation work
packets, not a competing project phase numbering system.

Current executable evidence is limited to:

- grammar acceptance through `grammar-valid.asv` and four invalid fixtures;
- ASV-to-XML for the checked-in pen/repeat/move/turn fixture and all bundled
  Fibonacci, FizzBuzz, fractal-tree, proper-tail-calls, and square examples;
- custom definitions and calls, conditions, `for`, assignments, arithmetic,
  comparisons, `say`, `report`, `stop this script`, and pen state;
- schema, semantic, and Snap! 12.4.6 load validation for those generated
  projects.

Do not treat the broad grammar fixture as AST, compiler, or round-trip coverage.
Add feature-focused fixtures so a failure identifies the responsible construct.

### Stage A: Inventory and infrastructure

Implements Roadmap phase 1.

- Freeze the 29-file corpus list.
- Add a DOM-normalization and comparison helper.
- Add AST/sidecar model types.
- Add an acceptance runner that reports unsupported coverage without claiming
  success.
- Establish selector-frequency and unsupported-selector reports.

### Stage B: Generic lossless block graph

Implements Roadmap phase 2.

- Preserve all built-in and custom block nodes as generic semantic nodes.
- Add generic literal/list/ref/option/bool/comment node printing.
- Keep exact metadata in the sidecar.
- Achieve structural XML round trips for noncustom script graphs even before every
  selector receives an idiomatic phrase.

This stage may use a bounded `block`/`argument` spoken fallback so unknown blocks
remain lossless without expanding the final language prematurely.

### Stage C: Canonical vocabulary

Implements Roadmap phase 3.

- Replace generic fallback forms with canonical spoken phrases for all 125
  observed selectors.
- Add selector and slot metadata tests.
- Measure ASV token growth and small-model generation quality.

### Stage D: Custom blocks and closures

Implements Roadmap phase 4.

- Support 94 custom signatures;
- support local/global scope;
- support command/reporter/predicate definitions;
- support contexts, autolambdas, refs, and receiver/origin relationships.

### Stage E: Full corpus gate

Implements Roadmap phases 5 and 6.

- Require all 29 example projects to pass script-text and DOM equality.
- Require Snap gate success for every emitted project.
- Run the full suite in CI.
- Record intentional unsupported cases only as separate, explicitly failing
  exclusions; the final acceptance target has none.

## Risks

1. **Linearity is not enough.** Stable IDs, aliasing, and refs require a sidecar.
2. **Custom labels are ambiguous.** Longest-name semantic resolution must be
   deterministic and tied to active scope.
3. **Text values and keywords can collide.** `end text` must remain explicit and
   tested with literal keyword content.
4. **Canonicalization can hide drift.** DOM comparison must compare normalized
   values, not only the semantic AST.
5. **Corpus completeness is not browser runtime execution.** This plan proves
   serialization fidelity. A separate live Morphic gate must verify object
   identity, project execution, stepping, refs, and scope in the browser.
6. **Generic fallback can become permanent.** Every generic form must have an
   owner, a test, and a replacement deadline.
7. **Grammar acceptance is not compiler coverage.** A fixture may parse while
   semantic AST conversion or XML lowering still rejects it. Report all
   conformance levels separately.

## Exit criteria

- Every one of the 29 corpus files passes XML DOM equality.
- Every canonical script is byte-identical after the XML-ASV-XML-ASV cycle.
- No unsupported executable selectors, tags, attributes, or ref patterns remain.
- Every generated XML passes the existing schema and semantic gate.
- The acceptance runner is deterministic, repeatable, and included in `npm test`.
- Documentation distinguishes executable-script codec coverage from the deferred
  full-project ASV surface.

Passing this plan establishes XML/ASV codec preservation. Agent integration still
requires the roadmap's partial-edit, live Morphic, and accessibility gates.

<!-- Co-authored by GitHub Copilot. Scope: full script round-trip acceptance planning. Model and reasoning-effort setting unavailable. Elapsed wall-clock time: 8m 27s (partial documentation-refactor interval). Energy (kWh) and CO2 unavailable. -->
