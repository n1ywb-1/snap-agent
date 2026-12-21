# Snap! Tutoring Agent Architecture and MVP Plan

- **Status:** Approved Architecture Plan
- **Date:** December 20, 2026
- **Owner:** Snap! Agent

## Related documents

- [Repository overview](../README.md)
- [Implementation guide](../README-AGENT.md)
- [Executive summary](../docs/snapscript-executive-summary.md)
- [Program master plan](./Snap%20Accessibility%20Agent%20Program%20Master%20Plan.md)
- [Research study](../research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md)
- [Language specification](../docs/6.%20Snap!%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)
- [ASV roadmap](./Accessible%20Script%20View%20Roadmap.md)
- [Human-centered evaluation plan](./Snap%20Accessibility%20Human-Centered%20Evaluation%20Plan.md)
- [Snap! agent UI open questions and answer plan](./Snap%20Agent%20UI%20Open%20Questions%20and%20Answer%20Plan.md)
- [Agent delivery plan](./Accessible%20Script%20View%20Agent%20Delivery%20Plan.md)
- [Round-trip acceptance plan](./Full%20Script%20Round-Trip%20Acceptance%20Plan.md)
- [Side-by-side Snap! comparison](../docs/asv-snap-comparison/README.md)

## Purpose

The current `scripts/snap-agent.ts` is a command-line proof of concept. It asks
Ollama for an entire Snap! XML project, validates the response with `snap-gate`,
repairs invalid output, and writes the accepted XML to disk. It does not interact
with a running Snap! project, inspect live Morphic objects, propose targeted
edits, preview changes, or provide transactional accept/reject and rollback.

This plan owns the Snap! tutoring agent's architecture, runtime behavior,
integration boundary, proposal protocol, tutor policy, accessible UI, and MVP.

## Authority and dependencies

- The research study owns accessibility and comparative-evidence requirements.
- The ASV language specification and Peggy grammar own ASV syntax.
- The round-trip acceptance plan owns codec preservation.
- The
  [Accessible Script View Roadmap](./Accessible%20Script%20View%20Roadmap.md)
  owns ASV, codec, and live-Morphic gates.
- The
  [Accessible Script View Agent Delivery Plan](./Accessible%20Script%20View%20Agent%20Delivery%20Plan.md)
  owns training, curriculum, and field evaluation.
- This plan owns agent implementation and Snap! integration.

The live Morphic block tree remains authoritative. ASV and XML are transport or
projection formats, never competing runtimes.

## Recorded decisions

- The first MVP waits for the ASV codec and live-Morphic gates. It does not add a
  second browser-edit path based directly on XML.
- The first mutation vertical slice is replacement of one selected numeric block
  input.
- Copilot is the initial model provider.
- Prompt-engineered Qwen through local Ollama is a later experimental adapter.
- Browser-local or other post-trained inference is deferred until quality is
  demonstrated through the common provider interface.
- Optional cloud inference is a later, explicitly selectable adapter.
- Project content may leave the local machine because the project is open source.
  Provider boundaries, prompt scope, and audit state must remain visible.
- Mike and Brian still need to approve the Snap! integration topology and
  tutoring-policy default.

## Proposed architecture

Use a brokered proposal model:

1. A Snap! host bridge exposes a narrow, versioned read/write contract.
2. The agent reads only the project scope permitted by that contract.
3. The model proposes a structured operation; it never mutates Snap! directly.
4. Deterministic code validates the proposal and previews its semantic diff.
5. The learner explicitly accepts, rejects, or steps through the proposal.
6. The host applies the approved operation atomically and can restore the exact
   pre-transaction state.
7. Tutor narration and executable mutation come from the same validated proposal
   so they cannot silently drift.

## Snap host bridge

Define a versioned `SnapAgentBridge` with read and mutation capabilities.

### Read capabilities

- identify the active project, stage, sprite, and selection;
- snapshot selected scripts or scopes;
- read variables, custom definitions, selectors, refs, comments, and metadata;
- produce ASV plus preservation metadata when the ASV codec is available;
- report execution state, errors, outputs, and stepping status;
- expose stable paths and revision tokens for selected nodes.

### Mutation capabilities

- begin a transaction against a stable revision;
- preview one or more validated operations;
- reject stale transactions;
- apply one transaction atomically;
- return an audited semantic diff and resulting revision;
- rollback the exact pre-transaction state;
- preserve IDs, refs, comments, scope, and unrelated nodes.

Every mutation method returns a typed result. The bridge must never accept raw
model output as an executable Snap! operation.

## Proposal contract

The proposal is a versioned, JSON-serializable envelope containing:

- protocol and schema versions;
- base project revision;
- target scope and stable node path;
- operation list;
- ASV patch and preservation-sidecar references;
- learner-facing explanation;
- Socratic question or hint;
- expected postconditions;
- confidence and unsupported-capability fields;
- audit identifier.

Validate the proposal schema before parsing ASV or touching Snap!. Unknown
operation kinds fail closed. The first allowed operation is
`replaceNumericInput`.

## Agent state machine

Use explicit, observable states:

1. idle;
2. collecting context;
3. waiting for provider;
4. proposal received;
5. schema validation;
6. ASV and semantic validation;
7. preview ready;
8. awaiting learner decision;
9. applying transaction;
10. applied;
11. rejected;
12. repair required;
13. rollback required;
14. failed.

Cancellation, timeout, malformed output, stale revisions, validation failure,
runtime error, and rollback failure have named transitions and tests.

## Model gateway

Extract a provider interface so agent behavior does not depend on one model
service.

Initial adapters:

- Copilot;
- deterministic scripted provider for tests.

Later adapters:

- local Ollama with prompt-engineered Qwen;
- browser-local WebGPU/Web Worker inference;
- explicitly enabled cloud inference.

The gateway owns prompts, streaming, token/context limits, cancellation, and
provider metadata. It does not know Morphic internals and cannot mutate Snap!.

Prompt assembly is versioned and bounded. It includes:

- tutor/system policy;
- user intent;
- minimal active project context;
- selected ASV scope and preservation metadata;
- relevant selector and definition vocabulary;
- deterministic diagnostics for repair;
- the proposal schema.

Whole-project context remains a benchmark or developer-debug mode, not the normal
editing path.

## Tutor policy

Keep pedagogical policy separate from parser, compiler, and bridge behavior.
The policy selects a learner-facing response and allowed action:

- diagnostic question;
- constrained hint;
- partial scaffold;
- explanation;
- direct validated edit.

The policy must:

- diagnose before generating a complete solution when appropriate;
- avoid editing unrelated code;
- explain why a proposed change is relevant;
- state uncertainty and capability limits;
- support learner-requested "show me," "do it," and "explain" modes;
- keep narration synchronized with the exact proposal.

## Integration topology comparison

| Option | Strengths | Weaknesses | Best use |
| --- | --- | --- | --- |
| **1. Embedded in a Snap! fork** | Direct access to authoritative Morphic state, runtime state, object identity, focus, stepping, preview, and rollback. Best accessibility integration. No cross-origin messaging layer. | Couples releases to a fork and requires an upstream-sync policy. Agent/model code becomes part of the Snap! application surface. | Recommended production target for tightly integrated tutoring. |
| **2. Companion iframe or browser extension** | Less invasive and supports independent agent release or prototype deployment. | Still requires a cooperating Snap! bridge. Cross-origin restrictions, permissions, browser parity, and message debugging add burden. | Temporary prototype shell if full fork work is not ready. |
| **3. Separately hosted tool** | Strong deployment separation, straightforward future cloud inference, and useful for whole-project generation. | Cannot inspect live Morphic state without a cooperating client. More stale-state, network, CORS, concurrency, and data-transfer risk. | Optional remote or cloud service later, not primary live tutoring. |

Option 3 means Snap! and the agent are separate applications exchanging explicit
messages, snapshots, diffs, or save files through a documented protocol, web API,
or localhost service.

### Recommendation

Target an embedded Snap! fork, but keep the agent core behind the same versioned
bridge so an iframe or hosted adapter can substitute during prototyping. Keep the
separately hosted form as an optional future gateway, not a second authoritative
project model.

## Tutoring policy comparison

| Mode | Strengths | Weaknesses | Best use |
| --- | --- | --- | --- |
| **Question first** | Strong Socratic method; reveals misconceptions; limits solution dumping. | Adds friction and depends on question quality. | Conceptual mistakes and curriculum goals. |
| **Hint first** | Preserves productive struggle with less friction. | Can over-constrain the solution or reveal an implementation choice. | Near-correct scripts and debugging. |
| **Learner-selected modes** | Preserves agency and supports Question, Hint, Explain, and Do the Change. | Adds controls and cognitive load; still needs a default. | Mixed experience levels and accessibility customization. |
| **Direct edit with explanation** | Fast and easy to audit. | Weakest pedagogy and greatest solution-copying risk. | Experienced users and explicit "fix this" requests. |

### Recommendation for review

Default to a diagnostic question for curriculum tasks, with a one-step switch to
Hint, Explain, or Do the Change. Explicit requests such as "fix it" or "make this
change" select direct proposal mode. Mike and Brian should approve the final
default and the rubric for pedagogical restraint.

## Accessible review UI

The first UI is one predictable tutoring panel containing:

- conversation and status stream;
- current target and scope;
- plain-language change summary;
- ASV before/after projection;
- semantic diff and validation results;
- Accept, Reject, Step Through, and Repair actions;
- rollback status;
- optional speech input and output over the same state.

Requirements:

- complete keyboard operation;
- coherent focus restoration;
- VoiceOver and NVDA-compatible labels and live-region review;
- high contrast and reduced motion;
- no semantic meaning communicated only by color, geometry, or punctuation;
- learner approval required before any project mutation.

## Persistence, audit, and privacy

Persist only explicitly scoped state:

- conversation state;
- accepted and rejected proposal summaries;
- provider and model version;
- schema and bridge versions;
- validation results;
- learner consent settings.

Provider boundaries, prompt contents, and project-data transfer must be visible.
Do not silently upload project content. Secrets and credentials remain outside
source and project artifacts.

## MVP stages

### MVP 0 — architecture harness

- Add typed proposal, bridge, state-machine, tutor-policy, and provider modules.
- Add deterministic fake bridge and scripted provider.
- Test transitions, stale revisions, cancellation, malformed proposals, and
  rollback.
- Preserve the CLI as a direct-XML benchmark.

### MVP 1 — read-only browser integration

- Show project and selected-scope summaries.
- Let the learner ask questions about a selected script.
- Observe live errors and runtime state.
- Do not mutate the project.
- Pass keyboard, focus, and live-region smoke tests.

### MVP 2 — validated numeric-input preview

- Generate a proposal to replace one selected numeric input.
- Validate the proposal, ASV, semantics, and expected postconditions.
- Show an audited before/after diff.
- Require Accept or Reject.
- Do not enable arbitrary multi-step edits.

### MVP 3 — transactional numeric-input edit

- Apply the accepted replacement through the bridge.
- Preserve the target's IDs, refs, scope, and unrelated nodes.
- Add exact rollback, stale revision, and interrupted-application recovery tests.

### MVP 4 — expanded one-construct edits

- insert or remove one statement;
- replace one reporter;
- rename one scoped variable where references are discoverable;
- modify one list or ring element;
- retain exact rollback for every edit family.

### MVP 5 — tutoring loop

- Add question, hint, explanation, partial scaffold, and direct-action modes.
- Keep proposal explanation synchronized with executable content.
- Repair only from deterministic validation diagnostics.
- Evaluate a fixed teaching-task benchmark.

### MVP 6 — provider expansion

- Evaluate prompt-engineered local Qwen through the same gateway.
- Add browser-local or optional cloud providers only after evidence supports
  them.
- Measure memory, latency, token efficiency, cancellation, and failure behavior.

## Explicitly out of scope for the first MVP

- fine-tuning or model compression;
- multi-agent orchestration;
- unrestricted natural-language tool calls;
- arbitrary whole-project mutation;
- autonomous acceptance without learner approval;
- full costumes, sounds, watcher, scene, or project-chrome authoring;
- mandatory voice input;
- production remote model hosting;
- a separate UCBLogo runtime path.

## Component layout

- `src/agent/`: state machine, proposals, policy, orchestration;
- `src/model/`: gateway, providers, prompt builders;
- `src/snap/`: bridge, browser adapter, transaction and diff helpers;
- `src/ui/`: accessible review panel and state projection;
- `tests/agent/`: unit and contract tests;
- `tests/integration/`: proposal-to-bridge transaction tests;
- browser acceptance tests: keyboard, preview, accept/reject, rollback, stale
  revision, and accessibility.

Reuse rather than duplicate:

- validation in `scripts/snap-gate.ts`;
- ASV parsing and lowering;
- selector manifest and fixtures;
- the CLI provider streaming and repair logic;
- the 29-project codec corpus when ready.

## Verification strategy

### Unit and contract tests

- proposal schema compatibility;
- state-machine transition table;
- revision and stale-token behavior;
- prompt bounds and redaction;
- operation validation;
- diff stability;
- tutor-policy decisions;
- rollback exactness through fake bridges.

### Integration tests

- proposal to preview to acceptance;
- all reject, cancel, timeout, and repair paths;
- malformed and unsupported output;
- unchanged adjacent-node assertions;
- ASV results compared with the retained direct-XML generator.

### Browser and accessibility tests

- complete keyboard-only flow;
- focus order and restoration;
- live-region message order;
- VoiceOver and NVDA walkthrough;
- high contrast and reduced motion;
- screen-reader-readable proposal summaries;
- no mutation before approval;
- rollback after each supported edit family.

## Comparative evidence

Use the existing direct-XML generator as a control. Measure:

- schema and semantic validity;
- partial-edit reliability;
- adjacent mutation;
- tokens and latency;
- repair attempts;
- learner comprehension;
- task completion;
- accepted versus rejected proposals.

No token or quality threshold is adopted before the measurement harness and
stakeholder approval exist.

## Risks and mitigations

1. **Second codec:** delegate serialization to shared ASV/codec modules.
2. **Validation bypass:** validate schema and operations before parsing or
   mutation.
3. **Incomplete rollback:** use revisioned transactions and test every operation.
4. **ASV readiness blocks editing:** continue read-only UI, bridge contracts, and
   Copilot harness work, but do not add direct-XML browser mutation.
5. **Narration/patch drift:** derive summary and preview from one validated
   proposal.
6. **Late accessibility:** make keyboard, focus, and live-region tests part of
   MVP 1.
7. **CLI/browser forks:** extract shared gateway, validation, and repair modules
   before building a second implementation.
8. **Unsafe scope:** enforce stable scopes, operation allowlists, and host
   permission boundaries.

## Implementation order

1. Write and approve this repository plan.
2. Extract shared proposal, gateway, validation, and repair contracts from the
   CLI.
3. Build fake bridge and scripted provider with state-machine tests.
4. Implement Copilot behind the provider gateway.
5. Implement a read-only Snap! bridge and accessible review panel.
6. After ASV and live-Morphic gates, implement selected numeric-input preview.
7. Implement the first transactional numeric-input edit.
8. Expand one-construct edit families.
9. Add tutor policy modes and repair behavior.
10. Evaluate local Qwen through the same gateway.
11. Add browser-local or optional cloud providers only after quality evidence.
12. Run comparative and accessibility gates before field evaluation.

## Outstanding stakeholder questions

For unresolved visual and interaction questions, use the
[Snap! agent UI open questions and answer plan](./Snap%20Agent%20UI%20Open%20Questions%20and%20Answer%20Plan.md).
The answer plan owns evidence acquisition and does not convert the concept mockup
into an approved interface.

1. Which integration topology should production target: embedded fork,
   companion shell, or separately hosted tool?
2. Which tutoring policy should be the default?
3. Which Copilot API or integration surface is approved for the initial
   provider?
4. Must every proposal require a learner click before preview or execution?
5. Which Snap! browser/platform and screen-reader matrix defines MVP acceptance?
6. Should the original whole-project CLI remain a supported surface or become a
   benchmark/developer-only tool?

<!-- Co-authored by GitHub Copilot. Scope: Snap! tutoring-agent architecture and MVP planning. Model and reasoning-effort setting unavailable. Elapsed wall-clock time: 1m 27s (current documentation interval). Energy (kWh) and CO2 unavailable. -->
