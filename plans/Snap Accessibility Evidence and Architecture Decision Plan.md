# Snap! Accessibility Evidence and Architecture Decision Plan

**Status:** Draft; Phase 0 research and preparation only
**Date:** December 21, 2026

## Related documents

- [Repository overview](../README.md)
- [Program master plan](./Snap%20Accessibility%20Agent%20Program%20Master%20Plan.md)
- [Human-centered evaluation plan](./Snap%20Accessibility%20Human-Centered%20Evaluation%20Plan.md)
- [SnapScript executive summary](../docs/snapscript-executive-summary.md)
- [Accessible Script View research study](../research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md)
- [Snap! tutoring agent architecture and MVP plan](./Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md)

## Executive summary

The goal is to make Snap! fully usable by people with disabilities, not
merely to add labels or satisfy a narrow conformance checklist. Reaching that
goal requires evidence about Snap!'s current behavior and about the
practical cost, risk, and accessibility ceiling of each possible
implementation strategy.

An initial technical review confirms that the accessibility problem is
primarily architectural. Snap!'s menus, dialogs, palette, scripting area,
blocks, and other IDE controls are rendered as Morphic objects inside a
canvas rather than as browser-managed DOM elements. A live browser snapshot
of the reviewed Snap! 12.4.6 checkout exposed an unnamed hidden textbox but
no semantic representation of the IDE or block structure.

Snap! is not starting from no keyboard support. Its Morphic implementation
already includes menu navigation, a hidden native text area for text input,
and a block-editor cursor that understands commands, inputs, and syntax
elements. The immediate problem is that this interaction model is private to
Morphic and is not exposed to screen readers, Braille displays, voice
control, switch systems, or normal browser focus navigation.

A full DOM rewrite might provide a cleaner accessibility foundation. Retaining
the existing canvas renderer with a semantic accessibility projection might
avoid a major migration. There is not enough empirical evidence to choose
between those approaches. Earlier estimates for either approach are planning
assumptions, not measured conclusions.

No production rewrite or accessibility architecture is selected by this
plan. The program begins with architecture-neutral best-practice research,
then brings paid disabled users into definition, audit, and decision-making.
Only after a participant-informed baseline audit should implementation
alternatives be evaluated through comparable, disposable experiments.

## Purpose

This plan owns the evidence program for deciding how to make the complete
Snap! experience accessible. It is broader than the Accessible Script View
(ASV) and tutoring-agent work.

ASV remains a legitimate accessibility hypothesis and may become one of the
evaluated alternatives. It is not the presumed solution to the full Snap!
accessibility problem. A prior decision to implement ASV, a canvas proxy, a
DOM block editor, or a complete renderer migration would be premature.

The program must answer:

1. Which tasks disabled users need to complete independently in Snap!?
2. How does the current Snap! application perform on those tasks?
3. What information and commands must an accessible interaction expose?
4. Which architecture can meet the participant-defined acceptance boundary?
5. Which approach has the lowest measured total cost, regression risk, and
   long-term maintenance burden?
6. What evidence justifies a release claim that Snap! or a defined subset is
   accessible?

## Scope

The evidence program includes the complete Snap! user experience:

- application discovery, landmarks, and focus management;
- menus, dialogs, palette, categories, and block search;
- sprite, costume, backdrop, sound, and scene management;
- stage controls, watchers, variable/list state, output, and errors;
- command, reporter, predicate, Boolean, variadic, C-slot, ring, lambda, and
  custom-block editing;
- nesting, wrapping, replacement, deletion, movement, undo, and redo;
- custom-block definitions, procedure metadata, comments, and type
  constraints;
- project creation, open, save, import, export, cloud use, and recovery;
- paint, sound, table, video, media, and extension workflows;
- keyboard, screen reader, Braille, low-vision, voice, switch, eye-gaze, and
  touch interaction where supported;
- runtime equivalence, model preservation, and regression behavior.

The initial plan does not authorize:

- a production rewrite;
- a committed canvas-to-DOM migration;
- formal participant recruitment before funding and ethics preparation;
- unpaid participant labor;
- claims of general accessibility based only on automated checks;
- exclusion of an architecture because it conflicts with a preferred design.

## Initial technical evidence and corrections to the earlier summary

The reviewed source was
[jmoenig/Snap](https://github.com/jmoenig/Snap) at
[`fd850d3ac6d11f36f39bdadc00f3cd645825af25`](https://github.com/jmoenig/Snap/commit/fd850d3ac6d11f36f39bdadc00f3cd645825af25),
reported in the browser as Snap! 12.4.6.

### Confirmed

- [Snap!'s page](https://github.com/jmoenig/Snap/blob/fd850d3ac6d11f36f39bdadc00f3cd645825af25/snap.html#L78)
  contains a single primary world canvas.
- Morphic describes all visible text, menus, buttons, fields, sliders, windows,
  and dialogs as Morphs within that canvas rather than browser DOM controls.
- At startup, the live accessibility tree observed in Chromium exposed one
  unnamed textbox. Morphic's
  [keyboard handler](https://github.com/jmoenig/Snap/blob/fd850d3ac6d11f36f39bdadc00f3cd645825af25/src/morphic.js#L12338)
  is a native zero-size textarea.
- That hidden textarea was initially focused, and Tab did not yield normal
  browser focus navigation in the tested startup state.
- The canvas had no accessible name or fallback content.
- The browser therefore had no semantic nodes for IDE controls, focus order,
  block hierarchy, values, selected state, or relationships.

### Existing capabilities that must not be discounted

- Morphic menus have
  [explicit keyboard navigation](https://github.com/jmoenig/Snap/blob/fd850d3ac6d11f36f39bdadc00f3cd645825af25/src/morphic.js#L8412)
  using arrows, Enter, Space, and Escape.
- `ScriptFocusMorph` provides an internal
  [syntax-aware block cursor](https://github.com/jmoenig/Snap/blob/fd850d3ac6d11f36f39bdadc00f3cd645825af25/src/blocks.js#L17449)
  and keyboard actions for navigation, insertion, deletion, movement,
  searching, undo, redo, and execution.
- Native textarea input provides an IME and text-editing bridge.
- The Accessibility menu already exposes keyboard editing, clicking sound,
  magnification, block size, fade, afterglow, contrast, and drag threshold.
- Snap!'s project model and serializers already provide structured project
  and block information that may support a semantic projection or an
  alternative editor.

The problem is therefore not simply “Snap! has no keyboard support.” It is
that substantial interaction behavior remains private to Morphic and
invisible to assistive technology.

### Claims requiring evidence or qualification

The following claims from the earlier executive summary must not be treated
as established facts:

- A “shadow” accessibility representation must synchronize at 60 frames per
  second. A semantic projection should update on semantic mutation,
  selection, and state changes, not necessarily on each canvas redraw.
- A DOM rewrite automatically provides usable Braille or voice access.
  Native semantics improve browser integration but do not solve nested
  block-editing language, hierarchy, or feedback by themselves.
- A canvas accessibility layer is necessarily moderate effort. Even basic
  assistive-technology support requires a usable semantic and command model,
  not merely mirrored labels.
- A DOM rewrite necessarily takes a particular number of months. The work may
  be smaller than a full Morphic rewrite because the runtime and project
  model could be retained, but that remains an empirical question.
- Menus and dialogs are already native non-canvas chrome. In the current
  application they are Morphs too.

## Decision principles

1. **Accessibility is a user outcome.** Standards conformance is necessary
   evidence, not the entire definition of success.
2. **No architecture is preselected.** Canvas, hybrid DOM, a headless model,
   and ASV remain hypotheses until measured.
3. **Disabled users are partners.** They help set tasks, severity, acceptance
   criteria, and architecture decisions rather than only validating completed
   work.
4. **The same acceptance suite evaluates every alternative.** This prevents
   each prototype from redefining success in its own favor.
5. **Start from behavior, not pixels.** Compare task completion, semantic
   state, command equivalence, and user understanding.
6. **Preserve one authoritative project model where possible.** A second
   mental or state model is an explicit risk, not an assumed implementation.
7. **Use evidence by strength.** Normative requirements, peer-reviewed
   research, platform guidance, product observation, hypotheses, and open
   questions remain distinguishable.
8. **Preserve existing workflows.** Mouse, touch, localization, extensions,
   project compatibility, and teaching use remain relevant even when an
   accessible path is added.
9. **Fail loudly.** Unsupported states, stale projections, lossy round trips,
   and uncertain data must be observable rather than silently degraded.
10. **No claim of full accessibility without user evidence.** Automated
    checks and owner-run testing cannot substitute for disabled users'
    independent task performance.

## Revised program sequence

### Phase 0: Best-practice and baseline evidence research

Phase 0 can begin without grant funding. It is a desk-research, source
inspection, and planning phase. It does not recruit participants, collect
participant data, implement a production solution, or declare an architecture
winner.

#### Research workstreams

1. **Normative standards and platform guidance**
   - WCAG 2.2 and relevant WCAG techniques;
   - ARIA Authoring Practices for composite controls, focus, application
     regions, trees, grids, dialogs, menus, and live updates;
   - ATAG and UAAG where applicable;
   - Section 508 and EN 301 549 mappings where publication or institutional
     deployment may require them;
   - current NVDA, JAWS, VoiceOver, Orca, TalkBack, Braille, switch, and
     voice-control guidance.

2. **Canvas and custom-control accessibility**
   - canvas fallback and DOM/ARIA proxy patterns;
   - focus ownership, virtual cursor behavior, application mode, and
     `aria-activedescendant` limitations;
   - names, roles, states, relationships, and live feedback;
   - browser zoom, forced colors, contrast, target size, reflow, and reduced
     motion.

3. **Accessible visual and block programming**
   - keyboard-native AST and tree editors;
   - speech and Braille representations of nested expressions;
   - alternatives to spatial dragging, snapping, and socket placement;
   - nested reporters, predicates, C-slots, rings, variadics, custom blocks,
     debugging, and execution state;
   - comprehension, discoverability, and cognitive load.

4. **Existing-practice comparison**
   - accessible Blockly, MakeCode, Scratch derivatives, accessible code
     editors, and other visual-authoring systems;
   - primary-source claims, implementation observations, and documented user
     research;
   - reusable patterns and evidence-backed limitations.

5. **Snap!-specific inventory**
   - Morphic controls and focus transitions;
   - menus, dialogs, project flows, inputs, keyboard editing, serializers,
     model APIs, and runtime feedback;
   - existing `ScriptFocusMorph` behavior and its suitability as prior art;
   - model/rendering coupling and potential semantic boundaries.

6. **Participatory research and ethics guidance**
   - disability-led co-design and participatory HCI;
   - compensation, accessible consent, accommodations, privacy, recording,
     retention, and withdrawal;
   - institutional review, grant, sponsor, and data-governance requirements;
   - methods for reporting uncertainty and small-sample limitations.

#### Evidence register

Every significant claim must be classified:

| Classification | Meaning |
| --- | --- |
| Requirement | Normative standard or applicable policy |
| Research finding | Peer-reviewed or otherwise methodologically documented result |
| Implementation guidance | Vendor, platform, or assistive-technology guidance |
| Product evidence | Directly observed behavior or a documented implementation |
| Hypothesis | Plausible but not yet validated |
| Open question | Insufficient evidence for a conclusion |

Each entry records its source, date, relevant versions, methods, population,
limitations, and affected decision.

#### Phase 0 outputs

- dated evidence bibliography and claim register;
- standards and platform-guidance matrix;
- accessibility and block-programming glossary;
- comparison of known interaction patterns and prior products;
- Snap! source and runtime behavior inventory;
- list of unknowns and architecture questions;
- draft technical baseline-audit checklist;
- draft critical-task candidates;
- participant, funding, expertise, ethics, and governance dependency list;
- explicit list of claims requiring disabled-user evidence.

#### Phase 0 exit criteria

Phase 0 is complete when:

- material requirements and claims have a primary source or are labeled as a
  hypothesis/open question;
- the team has a shared terminology and standards baseline;
- the Snap! source and browser baseline is documented;
- prior-art claims are source-checked rather than copied from marketing;
- the later audit and study-planning processes have traceable questions;
- no architecture is selected or treated as the replacement for user
  evidence.

### Personal lived-experience track

The project owner's accessibility experiences are valuable discovery
evidence and may identify long-standing barriers that a short formal study
misses. This track is an autoethnographic record, not a representative study.

The raw record may use prose, voice notes, transcripts, screenshots, or
screen recordings. It should not be forced prematurely into a technical
template. When useful, later structured extraction may record:

- task being attempted;
- expectation;
- observed behavior;
- workaround;
- time, fatigue, frustration, lost work, or trust impact;
- frequency and whether the issue is historical or current;
- Snap! version, OS, browser, and assistive technology;
- present reproducibility;
- requested remedy, kept separate from diagnosis.

Observation, interpretation, impact, and remedy remain distinct. Historical
grievances remain useful even if they no longer reproduce. They may reveal
regressions, unsupported workflows, cumulative harm, or reasons trust was
lost.

Only parts specifically authorized by the account holder should enter public
or shared artifacts. Raw recordings and sensitive details may remain private.
The narrative must not be softened, reframed as user error, or used to demand
additional unpaid labor.

### Funding and program-planning gate

Formal planning continues only when:

- participant compensation is funded;
- a research/data owner exists;
- accessibility accommodations and accessible materials are budgeted;
- ethics and institutional-review needs are understood;
- the initial disability-partner group is identified through accessible
  recruitment channels;
- participants can decline, withdraw, or limit recording without penalty.

This stage produces a study-program planning charter, not an immediate
protocol. It identifies decisions, candidate study families, prerequisites,
owners, budget ranges, dependencies, and unresolved governance questions.

### Co-created acceptance-criteria phase

Disabled Snap! users must join the definition of the evidence target before
tasks and architecture tests are frozen.

The partner group should include multiple perspectives:

- blind screen-reader and Braille users;
- low-vision users;
- keyboard-only, switch, eye-gaze, voice-control, and motor-access users;
- neurodivergent and cognitively disabled users;
- deaf or hard-of-hearing users where audio or video cues matter;
- novice and experienced Snap! users;
- educators and accessibility support staff.

No participant represents an entire disability group. The selection follows
the research questions and product risks.

Participants help identify:

- critical real-world tasks;
- expected hierarchy, feedback, and announcements;
- current workarounds and hidden effort;
- acceptable alternatives to drag-and-drop;
- task ordering, priority, and stop conditions;
- what “full,” “partial,” and “unusable” mean for the tested workflows.

### Participant-informed baseline audit

The baseline audit measures the unmodified Snap! application. It must not
become an implementation phase or a campaign to improve findings before the
baseline is complete.

#### Environment record

Pin and record:

- Snap! commit and reported version;
- browser, operating system, locale, and device;
- screen-reader, Braille, voice, switch, and other AT versions;
- clean-profile, cache, and service-worker state;
- IDE, app, presentation, and embedded mode;
- fixture project and data;
- date, observer, and participant consent state.

#### Canonical project corpus

Use a small reproducible corpus:

- starter project;
- flat command script;
- nested reporters and predicates;
- variadic inputs and C-slots;
- custom block, ring, and lambda examples;
- lists, variables, watchers, comments, and errors;
- costume, backdrop, sound, table, video, and extension content;
- a large project for performance and announcement stress.

#### Audit dimensions

1. **Browser semantics**
   - DOM and accessibility-tree inventory;
   - names, roles, values, states, relationships, and live regions;
   - virtual cursor and application-mode behavior;
   - canvas fallback and focus ownership.

2. **Keyboard operation**
   - discoverability and full task operation without a pointer;
   - focus entry, exit, trap, restoration, and visibility;
   - shortcuts, undo/redo, selection, and recovery.

3. **Screen reader and Braille**
   - spoken hierarchy and feedback accuracy;
   - concise versus verbose navigation;
   - Braille representation and truncation;
   - announcements during edits, movement, errors, and runtime updates.

4. **Low vision**
   - 200% and 400% zoom;
   - text scaling and browser magnification;
   - contrast and forced colors;
   - clipping, reflow, motion, focus visibility, and text spacing.

5. **Motor, voice, and alternative input**
   - switch-compatible traversal;
   - voice-accessible names and commands;
   - pointer-independent completion;
   - target size and drag dependence.

6. **Core workflows**
   - find and operate IDE controls;
   - create, open, save, recover, import, and export projects;
   - search for and insert blocks;
   - select, edit, wrap, replace, move, delete, nest, and undo blocks;
   - work with reporters, predicates, variadics, C-slots, rings, lambdas, and
     custom blocks;
   - run, stop, debug, read errors, and understand stage/watchers;
   - operate project, media, settings, cloud, localization, and extension
     features.

7. **State and reliability**
   - rapid edits and selection changes;
   - repeated undo and redo;
   - stale or missing semantic state;
   - large-project responsiveness;
   - serialized project and runtime equivalence.

#### Baseline evidence record

For each task and assistive-technology combination record:

- pass, partial, blocked, or not applicable;
- P0/P1/P2 severity and a participant-prioritized impact;
- exact keystrokes, commands, and AT mode;
- expected and actual speech/Braille output;
- focus and accessibility-tree evidence;
- fixture, environment, and reproduction steps;
- affected WCAG or platform requirement;
- discovery, semantics, operation, feedback, or visual-access category;
- current workaround and its cost;
- task completion, abandonment, retries, and assistance.

The resulting report includes a coverage matrix, failure heatmap, ranked
blockers, and a distinction between isolated chrome gaps and fundamental
block-editing problems.

### Formal study planning

The future study program must be planned with qualified researchers and
disabled participants. “Plan to plan” is an explicit preparatory stage; it
does not recruit participants or approve a protocol.

Potential study families include:

- discovery and co-design;
- participant-informed baseline task/usability audit;
- comparative evaluation of architecture spikes;
- longitudinal evaluation of an integrated prototype;
- classroom or educator evaluation if education outcomes are in scope.

For each proposed study, the later formal planning process defines:

- the decision question;
- participant populations and inclusion criteria;
- recruitment, compensation, and accommodations;
- sample strategy and limitations;
- remote versus in-person methods;
- tasks, controls, conditions, and outcome measures;
- consent, recording, privacy, retention, and withdrawal;
- moderation and analysis qualifications;
- ethics or institutional review;
- budget, schedule, staffing, and reporting;
- stop and correction conditions;
- a plan for reporting non-confirmatory and negative results.

The technical audit does not become a substitute for these studies. Conversely,
participant research does not replace reproducible conformance and technical
evidence.

### Architecture evaluation

After the baseline, evaluate the same representative workflows through
small, discardable vertical spikes. The difficult nested-block workflows are
decisive; simple menus alone are not sufficient.

#### Candidate A: Morphic canvas plus semantic accessibility projection

Retain Morphic rendering while exposing stable semantic nodes and a shared
command layer for keyboard, screen reader, Braille, voice, and switch input.
The experiment must determine:

- whether the live Morphic model can remain authoritative;
- whether semantic and focus state can stay synchronized;
- how names, relationships, and state are generated;
- whether the existing `ScriptFocusMorph` traversal can be reused;
- how many new accessibility definitions are required for each Morph or
  widget family;
- whether large scripts and rapid mutation remain responsive.

The proposal does not assume a browser Shadow DOM or a 60-fps DOM mirror.

#### Candidate B: Hybrid DOM IDE

Retain Snap!'s project/runtime functionality while implementing selected IDE
chrome and editing workflows with native DOM controls. The experiment must
determine:

- the minimum shared model/API required;
- how nested blocks, sockets, variadics, rings, and custom blocks are
  represented and edited;
- whether the stage remains canvas-based;
- how DOM state and Morphic/project state coexist during migration;
- compatibility with localization, extensions, existing mouse/touch
  behavior, serialization, and runtime state.

#### Candidate C: DOM editor backed by a separately extracted model

Use this option only if the first two candidates show that Morphic model and
rendering concerns cannot support the required semantic and command layer.
Candidate C must measure the cost of extracting a shared headless project and
block model, not merely the cost of drawing DOM blocks.

ASV, a spoken block-tree editor, an accessible AST editor, or direct XML can
be evaluated as interaction projections or controls within these candidates.
No one representation is assumed to fit every workflow.

## Representative spike slice

Every architecture candidate receives the same fixture and acceptance suite:

1. a representative dialog and menu;
2. palette search and block insertion;
3. a nested command with one reporter and one predicate;
4. block wrapping, replacement, movement, deletion, undo, and redo;
5. one variadic input and one custom-block ring;
6. focus, announcements, error feedback, and recovery;
7. save/load or live project serialization;
8. a large script containing repeated nested structures.

This is intentionally a vertical slice through the hardest accessibility
boundary, not a menu-label demonstration.

## Comparison metrics

Record for every candidate:

- engineering hours by architecture, implementation, AT integration,
  debugging, and regression handling;
- files, subsystems, new APIs, and semantic definitions touched;
- accessibility task success, time, errors, retries, and abandonment;
- speech order, missed information, Braille clarity, and announcement load;
- keyboard, voice, switch, and pointer-independent command completeness;
- focus and model synchronization drift under rapid changes;
- memory, latency, rendering, and responsiveness for large projects;
- project/XML round-trip fidelity and runtime equivalence;
- regressions in mouse, touch, localization, extensions, and existing
  project compatibility;
- maintenance effort when adding one new widget and one new block shape;
- participant preference, cognitive load, confidence, and qualitative
  reasons.

The maintenance-mutation test is required because a low initial demo cost may
hide perpetual duplicate updates or model drift.

## Decision gates

### Reject a canvas-plus-proxy candidate when

- a sampled complex block workflow cannot be completed equivalently;
- semantics and visual state repeatedly desynchronize;
- the projection requires uncontrolled per-frame rebuilding or duplicate
  business logic;
- user feedback cannot expose hierarchy, selection, and available actions
  adequately;
- adding routine new UI repeatedly requires high manual accessibility
  maintenance.

### Reject a DOM candidate when

- project/runtime equivalence cannot be preserved;
- required Snap! features or extension behavior cannot be represented;
- user, mouse, touch, localization, or existing-project regressions are not
  recoverable;
- the accessible DOM interaction still depends on coordinate-driven editing
  or lacks a tested block hierarchy;
- measured total cost and risk exceed the benefits for the agreed scope.

### Revise or narrow

Revise or narrow the scope when one candidate performs well for one surface
but not another. A hybrid choice must be based on a clear, tested boundary,
such as DOM for project chrome and a purpose-built accessible block editor
sharing one authoritative project model.

### Stop or select a fallback

Stop or select a fallback if:

- critical accessibility tasks remain blocked;
- model fidelity, transaction safety, or project compatibility cannot be
  established;
- participant risk, privacy risk, or research quality cannot be managed;
- the cost is not justified by measured benefit;
- the evidence cannot support a trustworthy accessibility claim.

A stop decision for one architecture does not automatically stop unrelated
standards research, documentation, bug fixes, or another candidate.

## Schedule policy

Earlier 6–18-month and 18–36-month estimates are not adoption criteria. They
are not supported by the code or by comparable implementation measurements.

Phase 0 may proceed during the grant-funding period. Calendar estimates for
participant recruitment, studies, architecture spikes, and implementation
must be established only after:

- the Phase 0 inventory is complete;
- partner participation and research governance exist;
- the baseline audit exposes the actual failure distribution;
- representative slices have measured cost data.

The final schedule is based on evidence and approved staffing, not on a
preference for the apparently simpler diagram.

## Governance and participant protections

Disabled Snap! users should be on the recurring decision-making team. They
are not only end-stage validators or unpaid QA labor.

Before participant research:

- compensate people for expertise and time;
- provide accessible recruitment, consent, assent, withdrawal, meetings,
  surveys, prototypes, and reports;
- provide required accommodations and compatible assistive technology;
- minimize health, identity, project, voice, and usage data;
- separate research identity from public issue, commit, or artifact records;
- do not publish raw voice/video, identifying information, or private project
  content;
- define retention, deletion, access, incident response, and data-reuse
  rules;
- allow participants to decline recording, screen sharing, or reuse.

Participants may keep a feature or release from being called accessible when
an agreed critical task remains blocked. Technical convenience alone is not a
reason to reject an accessibility finding.

## Documentation and publication rules

All reports must:

- date-stamp standards, browser, AT, and Snap! versions;
- link to primary sources and exact implementation evidence;
- distinguish observations, participant reports, inferences, requirements,
  and recommendations;
- report non-confirmatory and negative results;
- state limitations, uncertainty, and small-sample boundaries;
- preserve raw data privately and publish only approved, minimized summaries;
- keep the architecture comparison traceable to the participant-defined
  acceptance boundary.

## Deliverables

Phase 0 produces:

- this evidence and architecture decision plan;
- a date-stamped evidence register;
- the Snap! source and accessibility-tree inventory;
- a draft baseline audit protocol;
- a draft acceptance-task corpus;
- a plan-to-plan charter for formal studies;
- unresolved-question and dependency registers.

Funded work subsequently produces:

- compensated disability-partner and governance structure;
- participant-informed acceptance criteria;
- current Snap! baseline audit;
- approved study protocols;
- architecture-spike reports;
- comparative decision record;
- implementation plan, fallback, or documented stop decision.

## Immediate next actions

1. Accept or revise this foundational plan.
2. Continue Phase 0 standards, prior-art, and Snap! source research.
3. Prepare the date-stamped evidence register.
4. Create the canonical baseline project corpus without modifying Snap!.
5. Draft the technical baseline-audit checklist and task matrix.
6. Record the project owner's personal lived-experience findings under an
   explicit privacy designation.
7. Prepare, but do not execute, the later study-planning and funding package.
8. Do not authorize production architecture implementation until the
   participant-informed baseline and comparative gates are met.

<!-- Co-authored by GitHub Copilot (MAI Code 2; reasoning-effort setting unavailable). Scope: Snap! accessibility evidence and architecture decision planning. Elapsed wall-clock time: 4m 30s (measured documentation interval). Energy (kWh) and CO2: unavailable; no measured data or defensible estimation inputs available. -->
