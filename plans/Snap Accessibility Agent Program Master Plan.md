# Snap Accessibility Agent Program Master Plan

**Status:** Proposed program plan; pending Mike and Brian approval
**Date:** December 21, 2026

## Related documents

- [Repository overview](../README.md)
- [Implementation guide](../README-AGENT.md)
- [Executive summary](../docs/snapscript-executive-summary.md)
- [Full Snap! accessibility evidence and architecture decision plan](./Snap%20Accessibility%20Evidence%20and%20Architecture%20Decision%20Plan.md)
- [Research study](../research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md)
- [Language specification](../docs/6.%20Snap!%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)
- [ASV roadmap](./Accessible%20Script%20View%20Roadmap.md)
- [Round-trip acceptance plan](./Full%20Script%20Round-Trip%20Acceptance%20Plan.md)
- [Human-centered evaluation plan](./Snap%20Accessibility%20Human-Centered%20Evaluation%20Plan.md)
- [Agent architecture and MVP plan](./Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md)
- [Snap! agent UI open questions and answer plan](./Snap%20Agent%20UI%20Open%20Questions%20and%20Answer%20Plan.md)
- [Agent delivery plan](./Accessible%20Script%20View%20Agent%20Delivery%20Plan.md)
- [Side-by-side Snap! comparison](../docs/asv-snap-comparison/README.md)

## Purpose

This plan is the top-level authority for sequencing the Snap! accessibility
and tutoring-agent program. It connects the research study, language work,
lossless codec, Snap! integration, tutoring agent, and human-centered
evaluation. It owns cross-plan dependencies, program gates, team membership,
and decisions that cannot be resolved within one sub-plan.

The broader
[Snap! Accessibility Evidence and Architecture Decision Plan](./Snap%20Accessibility%20Evidence%20and%20Architecture%20Decision%20Plan.md)
owns the current-state baseline and the architecture-neutral decision about
how to make the complete Snap! IDE accessible. This master plan governs the
ASV/agent branch of that evidence program. It must not treat ASV, a canvas
accessibility layer, or a DOM IDE migration as the selected architecture
before the shared evidence and comparison gates.

The sub-plans remain authoritative for their subjects. This master plan
determines when a sub-plan may begin, which evidence it depends on, and what
evidence must exist before the program advances.

## Program outcome

Determine whether Accessible Script View can provide a usable, lossless,
spoken, keyboard-accessible projection of Snap! scripts and, if that
hypothesis survives technical and human evidence, use it as the reviewed
editing surface for a Snap! tutoring agent.

Success is not a polished demo. Success requires:

- preservation of the live Morphic block tree;
- reliable partial edits and rollback;
- meaningful accessibility and learning benefits for representative users;
- an explicit, validated alternative if Accessible Script View does not prove
  superior;
- a tutoring interaction that remains learner-controlled and auditable.

## Authority map

| Area | Authoritative document |
| --- | --- |
| Requirements, evidence, and Gate 0 research question | [Research Study: Accessible Script View](../research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md) |
| Full Snap! accessibility evidence and architecture choice | [Snap! Accessibility Evidence and Architecture Decision Plan](./Snap%20Accessibility%20Evidence%20and%20Architecture%20Decision%20Plan.md) |
| Program sequencing and cross-plan gates | This master plan |
| ASV syntax and intended language contract | [Snap! Script Language Specification](../docs/6.%20Snap!%20Script%20Language%20Specification_%20Accessible%20Script%20View.md) |
| Executable grammar development | [PEG Grammar and Accessible Script Syntax Plan](./PEG%20Grammar%20and%20Accessible%20Script%20Syntax%20Plan.md) |
| ASV technical sequence and release gates | [Accessible Script View Roadmap](./Accessible%20Script%20View%20Roadmap.md) |
| Lossless 29-project codec acceptance | [Full Script Round-Trip Acceptance Plan](./Full%20Script%20Round-Trip%20Acceptance%20Plan.md) |
| Snap! host bridge, transaction model, UI, and MVP | [Snap Tutoring Agent Architecture and MVP Plan](./Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md) |
| Training, curriculum, and agent delivery | [Accessible Script View Agent Delivery Plan](./Accessible%20Script%20View%20Agent%20Delivery%20Plan.md) |
| Participant research and accessibility evidence | [Human-Centered Evaluation Plan](./Snap%20Accessibility%20Human-Centered%20Evaluation%20Plan.md) |
| Optional UCBLogo parser experiment | [Peggy-to-UCBLogo Experiment Plan](./Peggy-to-UCBLogo%20Experiment%20Plan.md) |
| UCBLogo proof design and limitations | [UCBLogo SnapScript Interpreter Design Record](../docs/7.%20UCBLogo%20SnapScript%20Interpreter%20Design%20Record.md) |
| Stakeholder summary and review questions | [SnapScript Executive Summary](../docs/snapscript-executive-summary.md) |

The UCBLogo work is an exploratory semantics laboratory. It is not the Snap!
runtime, a user-study result, an accessibility-acceptance result, or a
production dependency.

## Team

The program team is broader than the engineering authors. Required
perspectives include:

- Jeff Laughlin: program implementation, integration, and documentation;
- Michael Ball: Snap! and project-supervision review;
- Brian Harvey: language, computer-science education, and Snap! review;
- internal SnapScript and agent testers;
- external Snap! educators and experienced Snap! users;
- novice and classroom Snap! learners;
- blind and low-vision participants;
- screen-reader, braille, tactile-graphics, keyboard-only, voice-input, and
  motor-access participants;
- neurodivergent participants and participants with relevant learning or
  cognitive disabilities;
- accessibility and human-computer-interaction reviewers;
- independent QA and research review;
- privacy, consent, and participant-data ownership.

Named participants and recruited communities must be recorded in the
human-centered evaluation plan without exposing private data in public
artifacts. External participants are compensated partners in definition and
evaluation, not unpaid end-stage QA labor.

## Program workstreams

### A. Research and language

- refine the accessibility and agent hypothesis;
- define and revise the v0.1 spoken language;
- compare ASV with direct XML and spoken block-tree alternatives;
- maintain the language specification and decision records;
- recruit participant feedback before canonical vocabulary is frozen.

### B. Lossless codec

- parse all executable Snap! XML shapes;
- represent semantics and preservation metadata;
- print canonical ASV deterministically;
- support all acceptance-corpus selectors and custom blocks;
- prove 29/29 canonical-text and XML-DOM round trips.

### C. Human-centered evaluation

- include representative disabled participants in co-design and testing;
- run repeated formative build-observe-revise cycles;
- test comprehension, task completion, errors, pronunciation, focus, and
  cognitive load;
- compare ASV with direct XML and spoken block-tree workflows;
- collect educator and learner feedback without treating participants as
  end-stage validators only.

### D. Snap! integration

- define the versioned Snap! host bridge;
- implement read-only observation first;
- prove live Morphic and runtime equivalence;
- add preview, accept, reject, stale-revision, rollback, and audit controls;
- preserve IDs, refs, comments, scope, and unrelated nodes.

### E. Tutoring agent

- retain the direct-XML path as a benchmark and fallback;
- implement typed proposals and deterministic validation;
- begin with one numeric-input edit after all required gates;
- expand only through individually tested operation families;
- evaluate tutoring quality, not only syntax generation.

### F. Release and operations

- maintain privacy, consent, provider-boundary, and accessibility controls;
- publish only evidence-backed status;
- document supported browser and assistive-technology matrices;
- preserve rollback and incident-response paths;
- separate research previews from production releases.

## Integrated stages and gates

| Stage | Principal work | Required sub-plans | Exit gate |
| --- | --- | --- | --- |
| 0. Program authorization | Approve authority, team, participant model, privacy, and evaluation charter | This plan; Accessibility Evidence and Architecture Plan; Human-Centered Evaluation Plan; Architecture Plan | Phase 0 evidence ownership exists, disabled participants hold defined decision roles, and participant-research ownership exists |
| 1. Language and co-design | Refine v0.1 syntax with repeated participant review | Language Specification; Grammar Plan; Research Study | A testable language profile exists; disagreements and unsupported claims are recorded |
| 2. Lossless infrastructure | XML AST, sidecar, generic graph, diagnostics | ASV Roadmap phases 1–2; Full Script Plan | Every observed executable shape is represented or explicitly reported |
| 3. Corpus codec | 125 selectors, 94 signatures, canonical ASV, DOM equality | ASV Roadmap phases 3–6; Full Script Plan | All 29 projects pass canonical-text and XML-DOM gates with no exclusions |
| 4. Safe editing and human evidence | Partial edits, keyboard, screen reader, participant studies | ASV Roadmap phases 7–9; Human-Centered Plan | Targeted edits are lossless and representative users can understand, review, and control them |
| 5. Agent MVP | Read-only bridge, numeric preview, exact rollback | Agent Architecture Plan; Agent Delivery Plan | Invalid work cannot mutate Snap!; a learner can review and reject; live state remains authoritative |
| 6. Tutoring and field pilot | Additional operations, pedagogy, fixed curriculum, comparative evidence | Agent Delivery Plan; Human-Centered Plan | Repeated user evidence supports usefulness, safety, and accessibility |
| 7. Broader release or stop | Expand only after evidence; otherwise revise fallback or end ASV work | All applicable plans | Stakeholders approve release scope, or a documented stop/revision decision is made |

The stages are dependency gates, not a promise that every phase has identical
duration. Some architecture-harness and read-only work may run in parallel
with the codec, but mutating agent features must not cross the Gate 0
prerequisite.

## High-level estimate

The planning baseline is:

- **6–9 months:** technical and human-centered Gate 0 evidence, including the
  first complete lossless corpus and live Snap! checkpoints;
- **12–18 months:** a defensible, limited tutoring MVP with read-only
  integration, reviewed numeric-input changes, transaction safety, and
  repeated participant evidence; and
- **18–24+ months:** broader operation families, field evaluation, and full
  project-authoring scope.

These are calendar estimates with overlapping work, not a sum of sequential
stage durations. The one-year target is for a limited MVP and the first strong
evidence milestone, not the entire program or unrestricted project editing.

The baseline assumes:

- one sustained implementation lead with additional engineering or research
  help during peak phases;
- regular Mike and Brian review without long decision gaps;
- internal and external participants recruited from the start;
- access to relevant assistive technology and Snap! test environments;
- at least three formative build–observe–revise cycles;
- independent QA at stage gates;
- no unresolved blocker requiring a language redesign, major Snap! topology
  change, or institutional-review delay.

Each assumption is a schedule risk. If staffing, participant access, topology,
or review authority is unavailable, the stage gate remains fixed and the
calendar moves.

## Timeline

| Window from authorization | Program work | Expected result |
| --- | --- | --- |
| Months 0–1.5 | Charter, research governance, recruitment, topology review, v0.1 language question set | Approved program and first participant cohort |
| Months 1–4 | Language co-design and lossless AST/sidecar infrastructure | Stable profile for testing; generic XML preservation |
| Months 3–8 | Selector vocabulary, custom blocks, closures, scopes, deterministic printer | Broad executable-corpus coverage |
| Months 6–10 | 29-project canonical and DOM-equivalence gates | Reproducible lossless codec |
| Months 3–12 | Recurring participant studies, partial-edit research, accessibility UI | Multiple revision cycles and recorded user evidence |
| Months 8–12 | Live-Morphic equivalence and Gate 0 comparative evidence | Continue, revise, stop, or select fallback |
| Months 6–15 | Agent harness, read-only bridge, numeric preview and rollback | Limited mutating Snap! MVP after gates |
| Months 12–18 | Curriculum tasks, expanded edit families, supervised field pilot | Defensible tutoring MVP |
| Months 18–24+ | Provider comparison, broader authoring, release hardening | Wider release scope or a documented stop |

Human-centered evaluation is intentionally continuous. It begins before the
language is frozen and continues through field use; it is not a final testing
window inserted after implementation.

## Program Gantt

```mermaid
gantt
    title Snap Accessibility Agent Program — Planning Baseline
    dateFormat YYYY-MM-DD
    axisFormat %b %Y
    tickInterval 3month
    todayMarker off

    section Governance and research
    Charter and master-plan approval           :crit, charter, 2027-01-04, 6w
    Recruitment, consent, and accommodations  :crit, research_setup, 2027-01-04, 10w
    Recurring participant studies              :crit, participant_research, after research_setup, 58w

    section Accessible Script View
    Language co-design                         :crit, language, 2027-01-18, 12w
    AST, sidecar, and generic graph            :crit, codec_core, 2027-02-01, 20w
    Selector vocabulary and custom blocks      :crit, vocabulary, 2027-04-05, 24w
    Canonical-text and DOM corpus gates        :crit, corpus_gates, after codec_core, 24w
    Partial-edit integrity                     :crit, partial_edit, 2027-07-05, 16w
    Live-Morphic and research Gate 0           :milestone, gate0, 2027-11-15, 0d

    section Snap! agent
    Architecture harness and fake bridge       :agent_harness, 2027-04-05, 12w
    Read-only Snap! bridge and accessible UI   :read_only, after agent_harness, 18w
    Numeric preview, accept/reject, rollback   :crit, numeric_mvp, after gate0, 18w
    Expanded one-construct edit families       :expanded_edits, after numeric_mvp, 14w
    Tutoring loop and supervised field pilot   :field_pilot, 2028-03-06, 24w

    section Release
    Limited-MVP decision                       :milestone, mvp_gate, 2028-03-06, 0d
    Full project-authoring scope               :full_authoring, after mvp_gate, 36w
```

| Visual | Meaning |
| --- | --- |
| 🟥 Red bar | Critical-path or gate-dependent work tagged `crit` |
| ⬛ Dark bar | Standard workstream work that may proceed in parallel |
| ◆ Diamond | Decision or evidence milestone; no implementation duration |

Colors follow the active Mermaid theme, but the semantic distinction is
controlled by the task tags above.

The chart uses an illustrative January 2027 authorization date. Actual dates
must be rebased to the approved staffing and participant-recruitment plan.
Dependencies and stage gates take precedence over the drawn dates.

## Go/no-go criteria

### Go

The program may proceed when:

- technical preservation gates pass at their required scope;
- representative participants can understand and control the reviewed
  workflow;
- ASV has a measured, justified benefit over direct XML or another fallback for
  the intended use;
- failures are diagnosable and do not silently mutate adjacent work;
- Mike, Brian, implementation, QA, accessibility, and participant-research
  owners approve the next stage.

### Revise

The program must revise the design when:

- users consistently misunderstand a keyword, profile, or review step;
- a block family cannot be represented without lossy exceptions;
- the canonical printer drifts or produces unstable text;
- screen-reader or keyboard interaction is technically possible but not usable;
- model or UI quality hides uncertainty from the learner.

### Stop

The program must stop or select a fallback when:

- lossless round trips cannot be established for the approved corpus;
- participant evidence shows no meaningful accessibility or editing benefit;
- the workflow cannot preserve learner control, informed consent, and rollback;
- risk to participants, projects, or privacy cannot be mitigated;
- the continuing cost is not justified by the measured benefit.

A stop decision applies to the ASV path, not automatically to other valuable
agent infrastructure. Direct XML or an accessible spoken block-tree surface may
remain as reviewed fallback experiments.

## Quality process

Every approved stage must use:

- bounded implementation slices;
- test-first or evidence-first acceptance criteria;
- focused tests before broad suites;
- independent QA at stage boundaries;
- participant research with approved accommodations and consent;
- explicit defect and decision records;
- no success claim based on parser, Node, UCBLogo, XML, or owner-run browser
  checks alone;
- fresh artifacts and live Snap! validation for browser behavior;
- no production mutation without learner approval and rollback evidence.

## Program review cadence

- Every implementation slice identifies its controlling sub-plan and exit
  criterion.
- Mike and Brian review language and architecture decisions at documented
  checkpoints.
- Internal and external testers participate from prototype review onward.
- Disabled participants and educators participate in each formative cycle,
  not only at final acceptance.
- A stage-gate review records the decision, evidence revision, unresolved risks,
  and whether the next stage may begin.
- The master plan is updated when authority, dependencies, scope, or gates
  change.

## Immediate next action

Before additional production-oriented agent implementation:

1. approve or revise this master plan;
2. approve the broader evidence and architecture decision plan;
3. conduct Phase 0 standards, prior-art, and Snap! baseline research;
4. approve the human-centered evaluation plan;
5. define the first paid participant cohorts and research owner;
6. record the Snap! integration topology and tutor-policy decisions;
7. freeze the first language-review profile only after the relevant
   participant and architecture questions are in view;
8. begin lossless codec work and early participant co-design in parallel only
   where they remain compatible with the architecture-neutral evidence
   program.

<!-- Co-authored by GitHub Copilot (MAI Code 2; reasoning-effort setting unavailable). Scope: master program planning and evidence-plan integration. Elapsed wall-clock time: 4m 30s (measured documentation interval). Energy (kWh) and CO2: unavailable; no measured data or defensible estimation inputs available. -->
