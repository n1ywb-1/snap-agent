# Snap! Accessibility Human-Centered Evaluation Plan

**Status:** Proposed plan; pending Mike and Brian approval
**Date:** December 21, 2026

## Related documents

- [Repository overview](../README.md)
- [Implementation guide](../README-AGENT.md)
- [Executive summary](../docs/snapscript-executive-summary.md)
- [Full Snap! accessibility evidence and architecture decision plan](./Snap%20Accessibility%20Evidence%20and%20Architecture%20Decision%20Plan.md)
- [Program master plan](./Snap%20Accessibility%20Agent%20Program%20Master%20Plan.md)
- [Research study](../research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md)
- [Language specification](../docs/6.%20Snap!%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)
- [ASV roadmap](./Accessible%20Script%20View%20Roadmap.md)
- [Agent architecture and MVP plan](./Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md)
- [Snap! agent UI open questions and answer plan](./Snap%20Agent%20UI%20Open%20Questions%20and%20Answer%20Plan.md)
- [Agent delivery plan](./Accessible%20Script%20View%20Agent%20Delivery%20Plan.md)
- [Side-by-side Snap! comparison](../docs/asv-snap-comparison/README.md)

## Purpose and authority

This plan owns participant recruitment, study design, accessibility evidence,
consent, compensation, data handling, and usability gates for the Snap!
accessibility and tutoring-agent program. It is subordinate to the
[Snap Accessibility Agent Program Master Plan](./Snap%20Accessibility%20Agent%20Program%20Master%20Plan.md)
and implements the participant-evidence requirements of the broader
[Snap! Accessibility Evidence and Architecture Decision Plan](./Snap%20Accessibility%20Evidence%20and%20Architecture%20Decision%20Plan.md).

Technical plans may prove parsing, preservation, runtime equivalence, and
transaction safety. They cannot prove that the language or agent is usable by
the people it is intended to serve.

The current phase is planning to plan formal studies. No participant
recruitment, recording, or formal protocol begins before funding,
compensation, privacy, accessibility, and institutional-review requirements
are owned and approved.

## Required participation

The program must include internal and external participants in recurring
research and testing:

- Mike, Brian, Jeff, and other project maintainers;
- internal SnapScript and agent testers;
- educators who teach Snap! or related computing curricula;
- experienced Snap! users;
- novice Snap! learners;
- blind and low-vision users;
- screen-reader, braille, refreshable-display, and tactile-graphics users;
- keyboard-only and switch or alternative-input users;
- participants with motor disabilities;
- Deaf or hard-of-hearing participants where audio-dependent features are
  evaluated;
- neurodivergent participants and learners with relevant cognitive or
  language-processing disabilities.

Representation must follow the study questions and product risks. No single
participant is expected to represent an entire disability community.

## Participant roles

### Co-design advisors

A small recurring group contributes before implementation decisions are
frozen. Co-designers review vocabulary, examples, workflows, failure states,
and acceptance criteria.

### Formative testers

Rotating small cohorts observe successive prototypes and identify ambiguity,
friction, failure, and missing access needs.

### Summative evaluators

New or reserved participants complete fixed tasks against a stable revision
after major changes. They must not be limited to people who helped design the
feature under test.

### Educators and facilitators

Teachers, tutors, and accessibility staff assess classroom fit, instruction,
setup, consent, and support burden.

### Lived-experience contributors

The project owner and other authorized contributors may maintain personal
autoethnographic records of recurring barriers, workarounds, cumulative
effort, and historical grievances. These records are valuable discovery
evidence but are not automatically generalizable findings or formal
participant-study data.

Raw lived-experience material remains private unless its owner explicitly
authorizes reuse. Structured derivatives must preserve the distinction
between observation, interpretation, impact, and requested remedy.

## Planning-to-plan prerequisites

Before a formal study protocol is drafted, the program must identify:

- the decision question each study will inform;
- participant groups, recruitment channels, compensation, and
  accommodations;
- accessible consent, assent, withdrawal, recording, and data-governance
  procedures;
- candidate tasks, comparison conditions, and outcome measures;
- remote versus in-person constraints;
- researcher and moderator qualifications;
- ethics or institutional-review requirements;
- funding, staffing, schedule, and participant-burden limits;
- stop conditions and a plan for reporting non-confirmatory results.

This planning phase is itself a deliverable. It must not be mistaken for
participant recruitment or approval to begin research.

## Ethics and participant protections

Before recruitment:

- define the research owner and institutional or sponsor review requirements;
- establish accessible consent, assent, and withdrawal procedures;
- provide plain-language study information in accessible formats;
- compensate participants for expertise and time;
- provide required accommodations and compatible assistive technology;
- minimize collection of disability, identity, project, voice, and usage data;
- separate research identity from public issue, commit, or artifact records;
- define retention, deletion, access, and incident-reporting rules;
- allow participants to decline recording, screen sharing, or data reuse.

The repository must never publish identifying participant data, health data,
or raw voice/video recordings.

Participants are compensated partners in the process. They are never unpaid
QA labor, and their time or data is not a prerequisite for receiving project
access or support.

## Study questions

The evaluation must answer:

1. Can participants accurately interpret and vocalize ASV structure?
2. Can they detect, accept, reject, and repair proposed edits?
3. Does ASV reduce ambiguity or error compared with direct XML, visual blocks,
   and a spoken block-tree workflow?
4. Can participants complete tasks with their normal assistive technology and
   input method?
5. Can they preserve or restore project state after an error or interruption?
6. Do educators consider the workflow teachable and suitable for real Snap!
   learning tasks?
7. Do perceived benefits justify the added language and setup complexity?

## Comparison conditions

Where ethical and practical, compare:

- current visual Snap! blocks;
- Accessible Script View;
- direct Snap! XML;
- an accessible spoken block-tree or block-navigation approach.

Before architecture-specific comparisons, establish a participant-informed
baseline of current Snap! behavior. A baseline audit is not an ASV success
test; it is the shared evidence against which later alternatives can be
judged.

Do not assume one control applies to every task. Record task order and learning
effects, and avoid using a participant's prior familiarity with XML, Logo, or
terminal interfaces as an undisclosed proxy for suitability.

## Repeated evaluation cycles

### Cycle 1: Discovery

- interview co-design advisors and educators;
- observe current Snap! accessibility workarounds;
- review candidate vocabulary and tasks;
- identify showstoppers before parser or UI details harden.

Discovery also includes a current-state task audit and may use the project
owner's authorized lived-experience record to identify overlooked workflows.
The personal record does not replace other participants.

### Cycle 2: Formative language prototype

- test line reading, keywords, explicit `end` boundaries, variables, literals,
  custom names, turns, lists, and basic control;
- compare low-verbosity and high-clarity profiles;
- revise syntax before canonical printer lock.

### Cycle 3: Formative editing workflow

- test selected-scope summaries, proposals, semantic diffs, read aloud,
  accept, reject, step-through, repair, and rollback;
- measure focus stability, comprehension, errors, and uncertainty;
- revise UI and agent policy.

UI questions, evidence owners, and answer gates are maintained in the
[Snap! agent UI open questions and answer plan](./Snap%20Agent%20UI%20Open%20Questions%20and%20Answer%20Plan.md).

### Cycle 4: Integrated Snap! pilot

- run the stable language and bridge against representative live Snap!
  projects;
- compare successful edits, adjacent mutation, task time, error recovery, and
  learner confidence;
- include novice and experienced Snap! users.

### Cycle 5: Summative field evaluation

- use a frozen task corpus and fixed revision;
- include reserved evaluators and classroom contexts;
- report quantitative and qualitative evidence separately;
- do not silently change the hypothesis, task corpus, or success criteria after
  viewing results.

## Minimum evidence

Before production-oriented agent mutation:

- repeated formative studies must include participants with relevant
  disabilities and standard assistive technologies;
- critical tasks must be completable by keyboard or the participant's normal
  input method;
- participants must be able to identify what will change and reject it;
- errors must not be misrepresented as model, parser, UI, or accessibility
  success;
- findings must be traceable to design revisions;
- unresolved severe accessibility defects block the next stage.

Before comparing architecture alternatives, the current Snap! audit must
also establish:

- the distribution of failures among discovery, semantics, operation,
  feedback, and visual access;
- the task categories that are possible only through private Morphic
  keyboard behavior;
- the workflows where users depend on pointer-only state or coordinate
  knowledge;
- the representative hard cases used for canvas-proxy, hybrid-DOM, and
  model-extraction experiments.

Before field release:

- VoiceOver and NVDA evidence exists for stable tasks;
- the declared browser and device matrix is tested;
- braille, tactile, or alternative-display support is evaluated where relevant;
- educator and learner evidence is reported;
- comparative results are recorded against direct XML or another approved
  control;
- privacy, consent, and compensation procedures are complete.

## Metrics

Record, at the task and participant-profile level:

- task completion and abandonment;
- time, retries, and assistance required;
- script interpretation accuracy;
- adjacent or unrelated mutation;
- ability to detect and reject an incorrect proposal;
- recovery from stale state, validation error, and rollback;
- screen-reader announcement order and missed information;
- focus loss and navigation dead ends;
- spoken ambiguity and pronunciation problems;
- cognitive-load and confidence ratings;
- educator preparation and support burden;
- participant preference and qualitative reasons.

Metrics must be reported with uncertainty and small-sample limitations. They
must not be used to infer performance for an entire disability group.

## Revision rules

Participant findings can change:

- keywords and aliases;
- canonical versus accepted surface profiles;
- spoken fractions, literals, and variable wording;
- review-panel structure and interaction order;
- tutor policy defaults;
- required warnings, confirmations, and rollback controls;
- scope or supported input methods.

Technical convenience alone is not a reason to reject an accessibility
finding. Changes require a recorded rationale and regression evidence.

## Exit gate

Human-centered evaluation passes when:

- repeated participants can complete the agreed critical tasks with their
  normal assistive technology;
- no unresolved severe accessibility defect affects an intended use case;
- learners can understand, approve, reject, and recover from proposed edits;
- comparative evidence shows a justified benefit or clear fallback decision;
- privacy and consent obligations are satisfied;
- Mike, Brian, implementation, QA, accessibility, and participant-research
  owners approve the next stage.

Failure means revise, narrow scope, select a fallback, or stop. It does not
authorize lowering the lossless or transactional safety requirements.

<!-- Co-authored by GitHub Copilot (MAI Code 2; reasoning-effort setting unavailable). Scope: human-centered evaluation planning and lived-experience integration. Elapsed wall-clock time: 4m 30s (measured documentation interval). Energy (kWh) and CO2: unavailable; no measured data or defensible estimation inputs available. -->
