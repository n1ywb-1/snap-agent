# Snap! Accessibility Agent and SnapScript

## Executive Summary

This repository is an experimental program for making
[Snap!](https://snap.berkeley.edu/) scripts easier to read, edit, and review
through speech, keyboard, braille, and an assistive tutoring agent.

The central prototype is **Accessible Script View**, also called **SnapScript**:
a punctuation-light, spoken, line-oriented projection of Snap!'s scripts. The
live Morphic block tree remains authoritative. SnapScript is not a replacement
runtime or a settled language design.

The current program has four connected parts:

1. **Accessibility research:** determine whether a spoken textual view helps
   Snap! learners and educators.
2. **Lossless codec:** convert Snap! XML and live block graphs to and from
   stable ASV without silent loss.
3. **Snap! integration:** preview, accept, reject, and roll back validated
   partial edits.
4. **Tutoring agent:** use the validated representation to diagnose, explain,
   and propose small learner-controlled changes.

This is a proof of concept for expert and participant review—not a production
claim and not yet a full 125-selector or 29-project round trip.

The broader
[Snap! Accessibility Evidence and Architecture Decision Plan](./plans/Snap%20Accessibility%20Evidence%20and%20Architecture%20Decision%20Plan.md)
defines the work required to compare ASV, a canvas accessibility layer, a
hybrid DOM IDE, and any necessary model extraction. ASV remains one
hypothesis; it is not the presumed solution for the complete Snap! IDE.

## Visual Overview

### Proposed accessible-agent interface

![Proposed SnapScript accessible-agent interface](./mockups/snapscript-accessible-agent-ui-mockup.jpeg)

*Concept UI only. A9–A14 label the intentional accessibility adaptations:
taller blocks and inputs, flatter hierarchy, larger high-contrast text, a
single predictable panel, and explicit keyboard-operable actions.*

### System architecture and data flow

![SnapScript system architecture and data flow](./docs/asv-system-architecture-and-dataflow.jpeg)

*The live Snap! Morphic block tree remains authoritative; ASV is the reviewed
text projection, and the agent proposes validated operations through a
transaction boundary.*

### Accessible Script View beside live Snap!

<table>
<tr>
<th>Accessible Script View</th>
<th>Generated Snap! caller and custom block</th>
</tr>
<tr>
<td width="46%" valign="top">

```text
to draw tree of size with depth
    if depth less than 1
        stop this script
    end
    move size steps
    left 25 degrees
    set new size to size times 2 divided by 3
    set new depth to depth minus 1
    draw tree of the new size with the new depth
    right 50 degrees
    draw tree of the new size with the new depth
    left 25 degrees
    move 0 minus size steps
end

when green flag clicked
    pen down
    draw tree of 60 with 4
    pen up
end
```

</td>
<td width="54%" valign="top">
<img src="./docs/asv-snap-comparison/fractal-tree-main.png" alt="Generated Snap! fractal-tree green-flag caller">
<br>
<img src="./docs/asv-snap-comparison/fractal-tree-definition.png" alt="Generated Snap! fractal-tree custom block definition">
</td>
</tr>
</table>

See the [full ASV/Snap! comparison](./docs/asv-snap-comparison/README.md) for
Fibonacci, FizzBuzz, Fractal Tree, Proper Tail Calls, and Square.

### User stories

#### Guided edit and review

![Guided Snap! agent edit workflow](./userstories/snap-agent-guided-edit-workflow.webp)

*A learner moves from visual difficulty to a keyboard-readable, staged,
reviewable edit without allowing the agent to mutate Snap! silently.*

#### Multimodal access

![Multimodal Snap! accessibility workflow](./userstories/snap-multimodal-accessibility-workflow.jpeg)

*Speech, braille, tactile graphics, keyboard, and visual feedback are treated as
coordinated access paths—not interchangeable substitutes.*

#### Voice and keyboard review

![Voice and keyboard Snap! review workflow](./userstories/snap-agent-voice-keyboard-review-workflow.jpeg)

*A learner requests a change, reviews the staged script aloud, inspects the
result, and retains control over acceptance.*

## Try the Current Work

### Live UCBLogo Web preview

- [Special SnapScript Web Edition release](https://n1ywb-1.github.io/ucblogo-code/snapscript/)
- [Launch the live UCBLogo ASV demo directly](https://n1ywb-1.github.io/ucblogo-code/snapscript/ucblogo.html)
- [ASV/Snap! side-by-side comparison](./docs/asv-snap-comparison/README.md)

### Shared SnapCloud projects

- [SnapScript Fibonacci](https://snap.berkeley.edu/project?username=n1ywb&projectname=SnapScript%20Fibonacci)
- [SnapScript FizzBuzz](https://snap.berkeley.edu/project?username=n1ywb&projectname=SnapScript%20FizzBuzz)
- [SnapScript Fractal Tree](https://snap.berkeley.edu/project?username=n1ywb&projectname=SnapScript%20Fractal%20Tree)
- [SnapScript Proper Tail Calls](https://snap.berkeley.edu/project?username=n1ywb&projectname=SnapScript%20Proper%20Tail%20Calls)
- [SnapScript Square](https://snap.berkeley.edu/project?username=n1ywb&projectname=SnapScript%20Square)

These are shared for direct access but not published in SnapCloud search.

### Local generated projects

- [Fibonacci ASV](./examples/fibonacci.asv) and
  [Snap! XML](./examples/fibonacci.xml)
- [FizzBuzz ASV](./examples/fizzbuzz.asv) and
  [Snap! XML](./examples/fizzbuzz.xml)
- [Fractal Tree ASV](./examples/fractal-tree.asv) and
  [Snap! XML](./examples/fractal-tree.xml)
- [Proper Tail Calls ASV](./examples/proper-tail-calls.asv) and
  [Snap! XML](./examples/proper-tail-calls.xml)
- [Square ASV](./examples/square.asv) and
  [Snap! XML](./examples/square.xml)
- [Generated project notes metadata](./examples/project-metadata.json)

## What Works Now

- Peggy grammar for a broad Accessible Script View syntax.
- Generated UCBLogo interpreter for experimentation and rapid examples.
- ASV-to-Snap!-XML lowering for all checked-in demo programs.
- Custom command and reporter definitions, calls, conditions, `for`, local
  assignments, variable and compound-expression repeat counts, arithmetic,
  comparisons, pen state, motion, text, report, say, and stop behavior.
- Schema and semantic validation for generated Snap! projects.
- Snap! 12.4.6 browser-load verification for the five demo projects.
- A consolidated preview and design comparison for review.

## What Does Not Yet Exist

- 29-project lossless corpus equivalence.
- All 125 observed selectors or 94 custom signatures.
- Full XML-to-ASV printing and metadata sidecar recovery.
- Live Morphic equivalence.
- Reliable arbitrary partial edits.
- Representative user-study evidence that the language improves accessibility.
- A production tutoring-agent bridge or release.

## Start Here by Role

### Mike and Brian

- [Executive summary](./docs/snapscript-executive-summary.md)
- [Full Snap! accessibility evidence and architecture decision plan](./plans/Snap%20Accessibility%20Evidence%20and%20Architecture%20Decision%20Plan.md)
- [Program master plan](./plans/Snap%20Accessibility%20Agent%20Program%20Master%20Plan.md)
- [Research study](./research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md)
- [Language specification](./docs/6.%20Snap!%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)
- [UCBLogo design record](./docs/7.%20UCBLogo%20SnapScript%20Interpreter%20Design%20Record.md)
- [ASV/Snap! visual comparison](./docs/asv-snap-comparison/README.md)

### Accessibility and learning researchers

- [Full Snap! accessibility evidence and architecture decision plan](./plans/Snap%20Accessibility%20Evidence%20and%20Architecture%20Decision%20Plan.md)
- [Human-centered evaluation plan](./plans/Snap%20Accessibility%20Human-Centered%20Evaluation%20Plan.md)
- [Accessible Script View research study](./research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md)
- [Agent delivery and field-evaluation plan](./plans/Accessible%20Script%20View%20Agent%20Delivery%20Plan.md)
- [Language specification accessibility rules](./docs/6.%20Snap!%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)

### Implementers

- [Snap! Agent implementation guide](./README-AGENT.md)
- [Accessible Script View Roadmap](./plans/Accessible%20Script%20View%20Roadmap.md)
- [Full Script Round-Trip Acceptance Plan](./plans/Full%20Script%20Round-Trip%20Acceptance%20Plan.md)
- [Snap! tutoring agent architecture and MVP plan](./plans/Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md)
- [PEG grammar and syntax plan](./plans/PEG%20Grammar%20and%20Accessible%20Script%20Syntax%20Plan.md)
- [Optional Peggy-to-UCBLogo experiment plan](./plans/Peggy-to-UCBLogo%20Experiment%20Plan.md)

### Reviewers and testers

- [Side-by-side ASV and Snap! captures](./docs/asv-snap-comparison/README.md)
- [Acceptance fixtures](./tests/README.md)
- [Snap! XML gate](./scripts/snap-gate.ts)
- [ASV-to-XML compiler](./scripts/accessible-script-to-xml.ts)
- [Project-note metadata](./examples/project-metadata.json)

## Program Structure

The
[evidence and architecture decision plan](./plans/Snap%20Accessibility%20Evidence%20and%20Architecture%20Decision%20Plan.md)
owns the complete Snap! accessibility question. The
[master plan](./plans/Snap%20Accessibility%20Agent%20Program%20Master%20Plan.md)
owns sequencing and dependencies for the ASV/agent branch. Sub-plans own
their subjects:

| Workstream | Primary plan |
| --- | --- |
| Full Snap! evidence and architecture choice | [Accessibility Evidence and Architecture Decision Plan](./plans/Snap%20Accessibility%20Evidence%20and%20Architecture%20Decision%20Plan.md) |
| Program integration and gates | [Master Plan](./plans/Snap%20Accessibility%20Agent%20Program%20Master%20Plan.md) |
| Language contract | [Language Specification](./docs/6.%20Snap!%20Script%20Language%20Specification_%20Accessible%20Script%20View.md) |
| ASV technical sequence | [ASV Roadmap](./plans/Accessible%20Script%20View%20Roadmap.md) |
| Lossless codec | [Full Script Round-Trip Plan](./plans/Full%20Script%20Round-Trip%20Acceptance%20Plan.md) |
| Human and accessibility evidence | [Human-Centered Evaluation Plan](./plans/Snap%20Accessibility%20Human-Centered%20Evaluation%20Plan.md) |
| Snap! integration and agent MVP | [Architecture and MVP Plan](./plans/Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md) |
| Training, curriculum, and field delivery | [Agent Delivery Plan](./plans/Accessible%20Script%20View%20Agent%20Delivery%20Plan.md) |

## Design Position

- Full Snap! accessibility architecture remains undecided until
  participant-informed baseline and comparative evidence exists.
- The live Snap! Morphic block tree is authoritative.
- ASV is an accessible projection beside the blocks, not an intermediate
  runtime.
- UCBLogo is a rapid semantics and grammar laboratory, not the final Snap!
  backend or user evidence.
- Unknown or lossy information must fail loudly or remain in preservation
  metadata.
- Agent mutations require validation, preview, learner approval, and rollback.
- Participants with relevant disabilities belong on the design and test team,
  not only at the final validation step.

## Current Evidence

Read:

- [Research summary and hypothesis](./research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md)
- [UCBLogo interpreter design record](./docs/7.%20UCBLogo%20SnapScript%20Interpreter%20Design%20Record.md)
- [Side-by-side comparison captures](./docs/asv-snap-comparison/README.md)
- [Test evidence notes](./tests/README.md)

The immediate technical question is no longer whether the five examples can be
generated: it is whether the language, codec, and editing workflow can scale
losslessly to the full Snap! corpus and remain more usable than direct XML or
another accessible block representation.

## Build and Test

Install dependencies and run the focused repository checks:

```sh
npm install
npm test
```

Regenerate all checked-in Snap! demo projects and their notes:

```sh
npm run generate:examples
```

Validate the generated UCBLogo interpreter:

```sh
npm run test:ucblogo
```

For the full command-line agent, ASV compiler, and UCBLogo workflow, see
[README-AGENT.md](./README-AGENT.md).

<!-- Co-authored by GitHub Copilot (MAI Code 2; reasoning-effort setting unavailable). Scope: repository entry-point update for the full Snap! accessibility evidence program. Elapsed wall-clock time: 4m 30s (measured documentation interval). Energy (kWh) and CO2: unavailable; no measured data or defensible estimation inputs available. -->
