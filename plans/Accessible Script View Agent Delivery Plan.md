# **Accessible Script View Agent Delivery Plan**

- **Prepared by:** Jeff Laughlin
- **For:** Michael Ball and Brian Harvey
- **Status:** Post-ASV-Gate Delivery Plan
- **Date:** December 20, 2026

## Related documents

- [Repository overview](../README.md)
- [Implementation guide](../README-AGENT.md)
- [Executive summary](../docs/snapscript-executive-summary.md)
- [Program master plan](./Snap%20Accessibility%20Agent%20Program%20Master%20Plan.md)
- [Research study](../research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md)
- [Language specification](../docs/6.%20Snap!%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)
- [ASV roadmap](./Accessible%20Script%20View%20Roadmap.md)
- [Human-centered evaluation plan](./Snap%20Accessibility%20Human-Centered%20Evaluation%20Plan.md)
- [Agent architecture and MVP plan](./Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md)
- [Round-trip acceptance plan](./Full%20Script%20Round-Trip%20Acceptance%20Plan.md)
- [Side-by-side Snap! comparison](../docs/asv-snap-comparison/README.md)

## Purpose and authority

This plan owns model training, browser integration, learner interaction, and
curriculum evaluation for the Snap! tutoring agent. It begins after the
[Accessible Script View roadmap](./Accessible%20Script%20View%20Roadmap.md)
approves agent integration.

The
[Snap! Tutoring Agent Architecture and MVP Plan](./Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md)
owns the concrete product architecture, Snap! bridge, proposal protocol,
transaction behavior, provider adapters, accessible review UI, and implementation
stages. This document owns later training and evaluation delivery.

The research study owns requirements and evidence. The language specification
and executable grammar own Accessible Script View syntax. The round-trip
acceptance plan owns codec preservation. This plan must not redefine those
contracts or claim that ASV is a runtime or intermediate representation.

## Delivery prerequisite

The tutoring agent may treat Accessible Script View as an editable source only
after Roadmap Phase 9 confirms:

- 29-project XML and canonical-ASV round-trip preservation;
- partial-edit integrity;
- live Morphic equivalence;
- VoiceOver and NVDA verification;
- measured comparison with direct XML generation and editing.

If ASV fails that gate, preserve the agent infrastructure and evaluate a
direct-XML or spoken-block-tree fallback. Do not weaken accessibility, lossless
metadata, or transactional edit requirements merely to keep the ASV path.

## Reusable assets from the prior Logo proof of concept

The UCBLogo tutoring work derisks several language-agnostic components:

- teacher/student trajectory generation;
- state tracking and mistake generation;
- execution-grounded evaluation;
- paired code and explanation output;
- supervised fine-tuning and preference-optimization infrastructure;
- crash, loop, and semantic-divergence diagnostics.

The 133 UCBLogo trajectories are prior-art evidence, not Snap! ASV training
examples. Snap! trajectories must be regenerated and validated against Snap!
semantics.

## Agent Phase 1 — Snap! trajectory dataset

Generate 150 to 250 multi-turn tutoring trajectories after the ASV contract and
execution harness are stable.

The dataset must cover:

- introductory and intermediate BJC concepts;
- small, partial script edits;
- common scope, indexing, recursion, list, and event mistakes;
- Socratic diagnosis and limited scaffolding;
- explicit accept, reject, and repair outcomes;
- validated ASV, sidecar, XML, and resulting Morphic states.

Every trajectory must identify its ASV profile and the exact project/runtime
version used for validation.

## Agent Phase 2 — post-training and alignment

Fine-tune an open-weight browser-viable model and compare it with two controls:

1. direct Snap! XML generation;
2. the retained base model without Snap! ASV training.

Measure:

- parse and schema validity;
- semantic selector and arity validity;
- partial-edit preservation;
- adjacent-node mutation;
- repair success;
- token and latency costs;
- pedagogical restraint;
- explanation-to-change consistency.

Any future compression target must be selected from measured browser memory and
latency results. A 1B–4B model range and 4-bit quantization remain candidates,
not commitments.

## Agent Phase 3 — browser integration

Embed inference behind a transactional proposal boundary:

1. learner states an intent;
2. the model proposes an ASV patch and explanation;
3. the system parses and resolves the patch;
4. XML/schema/semantic checks run;
5. live Morphic effects are previewed;
6. the learner accepts, rejects, or steps through the result;
7. accepted changes become the authoritative project state.

Keep inference in a dedicated Web Worker and evaluate CacheStorage or IndexedDB
for model-weight caching. The accessible drawer must provide full keyboard
navigation, predictable focus, a single consolidated status stream, high
contrast, and standard live-region behavior.

Speech input and text-to-speech are optional interfaces over the same proposal
and review state. They must not create a second semantic representation.

## Agent Phase 4 — curriculum and accessibility evaluation

Evaluate at least 100 authentic curriculum tasks, with a frozen benchmark split.
The evaluation must distinguish:

- model generation quality;
- ASV parser/compiler quality;
- live runtime equivalence;
- interface usability;
- pedagogical usefulness;
- screen-reader clarity.

Field studies must include screen-reader, keyboard-only, voice-input, and
neurodivergent learner perspectives. Report failures by layer so a parser defect
is not misclassified as a model or accessibility problem.

## Decision records still required

Before Phase 1 begins, record approved answers for:

- target classroom milestones and available compute;
- minimum browser and device hardware;
- access to assistive-technology participants;
- selected BJC curriculum corpus and licensing;
- local model serving and caching constraints;
- privacy, telemetry, and consent policy;
- fallback behavior if local inference is unavailable;
- stakeholder ownership of model releases and dataset versions.

No parser-language, grammar, 15 ms performance, or fixed token-reduction decision
belongs in this plan.

<!-- Co-authored by GitHub Copilot. Scope: tutoring-agent delivery and architecture planning. Model and reasoning-effort setting unavailable. Elapsed wall-clock time: 9m 54s across two measured documentation intervals. Energy (kWh) and CO2 unavailable. -->
