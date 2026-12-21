# Snap! Agent UI Open Questions and Answer Plan

**Status:** Proposed review plan; no visual or accessibility decision is approved until
the listed evidence exists.
**Date:** December 21, 2026

## Purpose and authority

This plan turns the unresolved visual and interaction questions raised by the
[SnapScript accessible-agent UI mockup](../mockups/snapscript-accessible-agent-ui-mockup.jpeg)
into answerable questions, named evidence owners, and a staged acquisition plan.
It does not approve the mockup, the proposed confirmation flow, or live Snap!
integration.

The mockup remains a concept only. A concept image can illustrate alternatives,
but it cannot establish screen-reader behavior, keyboard order, focus restoration,
contrast, reflow, state presentation, transaction safety, or learner comprehension.

Authority and dependencies:

- the [human-centered evaluation plan](./Snap%20Accessibility%20Human-Centered%20Evaluation%20Plan.md)
  owns participant recruitment, study design, consent, and usability evidence;
- the [tutoring-agent architecture and MVP plan](./Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md)
  owns the UI state model and mutation safety;
- this plan owns the open visual-design questions and evidence needed to answer
  them;
- implementation convenience is not evidence for an accessibility decision;
- participant findings may revise the mockup and must be recorded with the
  revision that prompted the revision.

## Review identity

- Repository: `n1ywb-1/snap-agent`
- Worktree: `/home/jeff/ucblogo-copilot/snap-agent`
- Branch: `master`
- Review revision: `762bda2eef7eca929341eed383c2a99de7cdbc70`
- Worktree state: clean
- Target artifact:
  [SnapScript accessible-agent UI mockup](../mockups/snapscript-accessible-agent-ui-mockup.jpeg)
- Review result: the artifact is concept-only and does not answer the open
  questions below.

## Severity and status

- **Blocking:** unresolved without this answer, the intended task cannot proceed
  safely or pass the design gate.
- **High:** significant usability or accessibility risk that must be resolved
  before field release.
- **Open:** a proposed answer and evidence record are still required.
- **Answered:** an approved answer is recorded with evidence, dissent, revision,
  owner, and QA review.
- **Deferred:** the question is not required for the current MVP but is tracked
  for a later scope decision.

## Open questions

### Task, scope, and proposal content

| ID | Open question | Evidence required | Primary owner | Phase |
| --- | --- | --- | --- | --- |
| UI-01 | What is the learner-facing primary task on first open: understand, ask, preview, accept, or repair? | Task analysis and a paper-prototype first-use test | Mike/Brian + UX/HCI | Before MVP 1 |
| UI-02 | How is target scope shown: project, stage, sprite, script, block, or stable node path? | Approved scope vocabulary and live sample tasks | Snap maintainer + lead engineer | Before read-only MVP |
| UI-03 | Where are stable selection and revision identifiers exposed versus retained only for audit? | Privacy-preserving interaction review | Bridge engineer + HCI reviewer | Before preview MVP |
| UI-04 | What must a plain-language proposal summary include and omit? | Participant comprehension testing | Tutor-policy owner + HCI | Before preview MVP |
| UI-05 | How are before/after ASV and semantic diff shown without overwhelming learners? | Side-by-side and inline prototype comparisons | ASV owner + HCI | Before preview MVP |
| UI-06 | What validation, uncertainty, and unsupported-capability information must be visible? | Error taxonomy and participant review | Agent architect + QA | Before preview MVP |
| UI-07 | Which actions appear by default: Accept, Reject, Step Through, Repair, and Read Aloud? | Task-frequency and cognitive-load findings | Tutor-policy owner | Before MVP 1 |
| UI-08 | Should the default tutor mode be diagnostic question, hint, explanation, or direct edit? | Pedagogy and stakeholder evidence | Mike/Brian + educator reviewers | Before tutor MVP |
| UI-09 | Does preview require a separate learner click or confirmation in addition to Accept? | Risk analysis and task testing | Mike/Brian + QA | Before mutation MVP |
| UI-10 | What happens on Reject: dismiss, restore, explain, or offer repair alternatives? | State-machine and user-task tests | Agent architect + HCI | Before mutation MVP |
| UI-11 | What does Step Through reveal, and how can each step be paused, repeated, or undone? | Keyboard walkthrough and participant tests | Tutor-policy owner | Before mutation MVP |
| UI-12 | What text order and pronunciation rules are used by Read Aloud for code and diff? | NVDA/VoiceOver and spoken-ambiguity tests | Accessibility reviewer | Before participant prototype |
| UI-13 | What provider boundary and consent copy appear before project context leaves the local machine? | Privacy/consent review and participant comprehension | Privacy owner + provider owner | Before provider integration |
| UI-14 | Which conversation, proposal, audit, and consent records persist, and for how long? | Data-retention design and consent review | Privacy owner | Before MVP 1 |

### Visual hierarchy and layout

| ID | Open question | Evidence required | Primary owner | Phase |
| --- | --- | --- | --- | --- |
| UI-15 | Which existing Snap! colors, typography, spacing, blocks, and components are authoritative? | Snap! UI inventory and maintainer approval | Snap maintainer + UI owner | Before visual redesign |
| UI-16 | What exact font families, sizes, weights, line heights, and code/prose distinctions are required? | Typography specs and high-zoom tests | UI owner + accessibility reviewer | Before visual redesign |
| UI-17 | What panel width and height should be used at approved desktop and smaller viewports? | Viewport matrix and content-fit tests | UI owner | Before responsive prototype |
| UI-18 | What is the exact reading and visual hierarchy: status, target, summary, preview, diff, actions? | Five-second and screen-reader comprehension tests | HCI reviewer | Before visual redesign |
| UI-19 | Do A9/A10 require exact minimum block and input dimensions, and what are those values? | Pointer, touch, keyboard, and low-vision tests | UI owner + motor-access participants | Before visual redesign |
| UI-20 | How do long names, scripts, diffs, validation text, and provider errors wrap or scroll? | Content-corpus stress tests | UI owner + QA | Before responsive prototype |
| UI-21 | How does the panel reflow alongside or over the Snap! stage at narrow widths? | Desktop, tablet, and narrow-viewport screenshots | UI owner | Before implementation |
| UI-22 | Can all intended tasks be completed at 200 percent and 400 percent zoom? | Zoom/reflow and browser test evidence | Accessibility reviewer + QA | Before MVP gate |
| UI-23 | Which Snap! versions, browsers, devices, and assistive technologies define acceptance? | Approved matrix with ownership and gaps | Program owner | Before MVP 1 |

### Color and state presentation

| ID | Open question | Evidence required | Primary owner | Phase |
| --- | --- | --- | --- | --- |
| UI-24 | What palette meets contrast requirements for text, blocks, focus, selection, status, and errors? | Computed contrast and visual-state testing | UI owner + accessibility reviewer | Before visual redesign |
| UI-25 | How are waiting, success, reject, error, stale, repair, and rollback shown without color alone? | State prototype and assistive-technology label review | HCI reviewer + QA | Before implementation |
| UI-26 | How does the UI behave with forced colors, dark mode, and high-contrast themes? | Browser theme and OS high-contrast tests | UI owner + accessibility reviewer | Before MVP gate |
| UI-27 | What motion is essential, and what appears under reduced-motion preferences? | Reduced-motion tests | UI owner | Before implementation |

### Keyboard, assistive technology, and input

| ID | Open question | Evidence required | Primary owner | Phase |
| --- | --- | --- | --- | --- |
| UI-28 | What is the complete Tab/Shift-Tab order and initial focus for each state? | Keyboard-only task scripts | Accessibility reviewer | Before MVP 1 |
| UI-29 | Which Space, Enter, Escape, Alt+, and single-key actions are available without conflicting with Snap!? | Shortcut collision and assistive-technology tests | Accessibility reviewer + Snap maintainer | Before MVP 1 |
| UI-30 | Where does focus go after proposal, validation, accept, reject, repair, timeout, stale revision, and rollback? | Named state-transition tests | QA + accessibility reviewer | Before MVP 1 |
| UI-31 | What exact live-region announcements occur, in what order, and at what verbosity? | NVDA/VoiceOver live-region evidence | Accessibility reviewer | Before MVP 1 |
| UI-32 | Are labels, names, roles, headings, relationships, and reading order sufficient for the complete workflow? | Screen-reader task completion | Blind/low-vision co-designers | Before MVP gate |
| UI-33 | How are punctuation, operators, nesting, fractions, variables, and explicit end delimiters spoken? | Participant pronunciation and comprehension tests | ASV language owner | Before language freeze |
| UI-34 | What plain, linear, text-only fallback is available if visual formatting is not usable? | Bare-text mode task comparison | HCI reviewer + blind participants | Before field MVP |
| UI-35 | Are targets, spacing, gesture alternatives, and switch/voice input support adequate? | Motor-access and switch/voice participant tests | Motor-access co-designers | Before MVP gate |
| UI-36 | What information must be available in braille or tactile/refreshable-display workflows? | Refreshable-braille and tactile-graphics evaluation | Braille/tactile co-designers | Before field release |

### State, recovery, and safety

| ID | Open question | Evidence required | Primary owner | Phase |
| --- | --- | --- | --- | --- |
| UI-37 | How are waiting, cancellation, provider timeout, malformed output, and retry represented? | State and failure-state prototypes | Agent architect + HCI | Before MVP 1 |
| UI-38 | How is stale project state shown, and can the learner recover or refresh without losing work? | Revision-token and stale-state tests | Bridge engineer + QA | Before mutation MVP |
| UI-39 | How are rollback availability, rollback success, and rollback failure communicated? | Transaction recovery participant tasks | Bridge engineer + QA | Before mutation MVP |
| UI-40 | Where do diagnostics go, and how can the learner repeat, repair, or leave an invalid proposal? | Repair-state usability testing | Agent architect + HCI | Before preview MVP |
| UI-41 | What state survives navigation, panel close, refresh, and Snap! project switch? | Persistence and stale-context test cases | Bridge engineer + privacy owner | Before MVP 1 |
| UI-42 | Is every agent state and host state visually distinguishable, announced, and reversible? | State-machine to UI mapping matrix | QA + architecture owner | Before MVP 1 |

### Evidence, participants, and release

| ID | Open question | Evidence required | Primary owner | Phase |
| --- | --- | --- | --- | --- |
| UI-43 | Which task, focus, comprehension, error, latency, and uncertainty metrics prove the design? | Approved metrics and small-sample methods | Research owner | Before study start |
| UI-44 | Does ASV improve comprehension or control versus visual blocks, direct XML, or spoken block navigation for each task? | Frozen comparative tasks | Research owner + evaluators | Before field decision |
| UI-45 | If ASV or the agent fails accessibility or usability gates, what fallback is presented? | Pre-approved fallback decision matrix | Mike/Brian + QA | Before field release |
| UI-46 | Who is authorized to approve visual, pedagogy, privacy, accessibility, and research decisions? | Named owner and decision charter | Program owner | Before co-design |
| UI-47 | Which participant cohorts are needed for each phase without overgeneralizing findings? | Recruitment and representation plan | Participant research owner | Before recruitment |
| UI-48 | Which copy terms are consistent across Snap!, ASV, validation, mutation, and rollback? | Terminology and voice checklist | Language owner + HCI | Before prototype freeze |
| UI-49 | What languages, numerals, punctuation profiles, and text-expansion constraints are in scope? | Localization matrix and approval | Product owner | Before field release |
| UI-50 | What evidence replaces the concept mockup FAIL with an implementation review PASS? | Independent visual/accessibility review against a frozen revision | Design reviewer + QA | Before MVP gate |

## Answer-acquisition plan

| Phase | Purpose | Participants and methods | Deliverables | Exit evidence |
| --- | --- | --- | --- | --- |
| 1. Decision charter | Separate approved choices from hypotheses | Mike, Brian, Jeff, Snap maintainer, privacy owner, HCI/accessibility reviewer; stakeholder workshop | Owner matrix, browser/AT matrix, first-use task, scope and tutor defaults, success criteria | All blocking stakeholder questions have named owners and no missing review authority |
| 2. Co-design | Discover vocabulary and failures before freezing UI | Blind/low-vision, keyboard-only, switch/voice, braille/tactile, motor-access, neurodivergent, novice, educator, and experienced-Snap! participants; interviews, card sorting, scenario walkthrough | Revised task flow, terminology, warning copy, action order, display-state inventory | No unresolved severe misunderstanding or missing intended use case |
| 3. Interactive prototype | Test hierarchy, focus, and proposal review without production mutation | Co-design advisers and formative testers; clickable/HTML prototype, keyboard scripts, 200/400 percent zoom, forced colors, reduced motion, NVDA/VoiceOver | Revisioned mockups, tab/focus map, live-region script, state wireframes, plain-text fallback | Independent visual PASS and representative keyboard/AT task completion |
| 4. Read-only integration | Exercise real Snap! state and status without mutation | Internal testers and representative participants; live Morphic read-only bridge, browser matrix, stale/error states | Evidence revision, browser/AT report, defect list, before/after diff behavior | No mutation outside approval and no unresolved critical focus/live-region defect |
| 5. Mutation pilot | Validate exact preview, approval, apply, reject, and rollback | Formative and reserved participants; frozen tasks, transaction scenarios, adjacent-node checks, rollback interruptions | Measured comprehension, acceptance/rejection accuracy, errors, focus loss, rollback evidence | Learners identify target and reject unsafe proposals; exact rollback; independent QA PASS |
| 6. Summative field review | Compare and decide whether broader release is justified | Reserved evaluators and educators; fixed corpus, frozen revision, comparative controls | Final report, limitations, fallback decision, release or stop recommendation | Human-centered exit gate, complete consent/privacy, no unresolved severe defect, required approvals |

## Evidence package

For every answered question, preserve:

- the exact question ID and proposed answer;
- the mockup or implementation revision reviewed;
- stakeholder or participant role, with no identifying or health data;
- browser, viewport, zoom, assistive technology, and input method;
- task or method used to obtain the answer;
- measured and qualitative results, including uncertainty and disagreement;
- dissent, if any, and whether it is resolved or retained as a risk;
- independent visual, accessibility, and QA review;
- owner approval and date;
- links to the revised mockup, state wireframe, test script, and decision record.

Do not report a participant count, accessibility outcome, or task result as
representative of an entire disability community. Small-sample limitations and
participant profiles must remain visible.

## Answer record template

```text
Question ID:
Answer:
Evidence revision:
Evidence package:
Participant or reviewer roles:
Browser/viewport/zoom/AT/input method:
Task or method:
Results and uncertainty:
Dissent or unresolved concern:
Decision owner:
Independent QA/review:
Status:
Revision date:
```

## Resolution workflow

1. assign the question to a named owner and evidence method;
2. collect evidence at the earliest phase that can resolve it;
3. propose an answer without silently changing a participant finding;
4. review the answer with affected stakeholders and accessibility participants;
5. record dissent and the reason any dissent is not blocking;
6. update the mockup or state specification and record the revision;
7. run targeted keyboard, AT, visual, and regression checks;
8. change status to `Answered` only after independent QA/review;
9. if evidence contradicts the proposal, revise or stop rather than treating
   the static mockup as authority.

## Blocked and stop conditions

The design work is blocked while any of these remain unresolved:

- the learner cannot identify target scope and exact changed content;
- preview or accept behavior does not preserve learner control;
- keyboard focus or restoration is undefined;
- live-region message order or screen-reader names are undefined;
- text cannot reflow at approved zoom or viewport sizes;
- contrast or state meaning depends only on color, geometry, or punctuation;
- provider/data boundaries or consent are not visible;
- stale revision, rollback, timeout, or failure recovery is undefined;
- the browser/AT matrix or evidence owner is missing;
- participant evidence is not available for an intended access path;
- independent QA is absent or disagrees with PASS status.

Severe unresolved accessibility defects block the next stage. Failure means
revise, narrow scope, select a fallback, or stop. It does not authorize lowering
lossless, transactional-safety, consent, or participant-protection requirements.

## Current gate

No answer is approved by this plan. The static mockup's A9-A14 adaptations remain
hypotheses until participant and technical evidence are recorded. Before mutation
MVP implementation, blocking questions UI-01 through UI-14, UI-15 through UI-36,
and UI-37 through UI-50 must have approved answers or an explicit deferred decision
with an accepted risk owner and stop condition.

<!-- Co-authored by GitHub Copilot. Scope: Snap! agent UI open-question and evidence plan. Model and reasoning-effort setting unavailable. Energy (kWh) and CO2: unavailable; no measured data or defensible estimation inputs available. -->
