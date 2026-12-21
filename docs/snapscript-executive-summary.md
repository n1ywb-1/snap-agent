# SnapScript Executive Summary

**Prepared for:** Michael Ball and Brian Harvey  
**Date:** December 21, 2026  
**Status:** Experimental prototype for review; not a final language proposal or
production implementation

![Proposed SnapScript accessible-agent interface](../mockups/snapscript-accessible-agent-ui-mockup.jpeg)

*Concept mockup for discussion. A9–A14 label the intentional accessibility
adaptations; the interface, confirmation flow, and live Snap! integration are
proposed—not implemented.*

## Related documents

- [Repository overview](../README.md)
- [Implementation guide](../README-AGENT.md)
- [Program master plan](../plans/Snap%20Accessibility%20Agent%20Program%20Master%20Plan.md)
- [Research study](../research/2.%20Research%20Study_%20Accessible%20Script%20View%20%28Logo-Style%29%20for%20Snap%21%20%281%29.md)
- [Language specification](./6.%20Snap!%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)
- [ASV roadmap](../plans/Accessible%20Script%20View%20Roadmap.md)
- [Human-centered evaluation plan](../plans/Snap%20Accessibility%20Human-Centered%20Evaluation%20Plan.md)
- [Agent architecture and MVP plan](../plans/Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md)
- [Agent delivery plan](../plans/Accessible%20Script%20View%20Agent%20Delivery%20Plan.md)
- [Side-by-side ASV/Snap! comparison](./asv-snap-comparison/README.md)

## Context and Request for Expertise

Snap! projects use XML and a visual block environment that are difficult to
review with text-to-speech, edit safely, or use as a reliable interface for AI
assistance. SnapScript, also called Accessible Script View, is an experiment in
providing a spoken, line-oriented representation of Snap! scripts.

This is intentionally an early proof of concept. The language has not yet been
validated as the right educational or accessibility model, and Jeff is not
the language-design expert here. Mike and Brian's linguistic, pedagogical, and
Snap! expertise are needed to determine what should survive, what should
change, and whether this is the right direction at all.

## Progress

- Defined an initial speech-oriented language without hidden punctuation.
- Implemented a Peggy grammar and parser.
- Built a generated UCBLogo interpreter for testing language behavior,
  recursion, local variables, arithmetic, and turtle graphics.
- Published an interactive [SnapScript Web preview][preview].
- Demonstrated Fibonacci, FizzBuzz, a recursive tree, and 50,000-deep tail
  recursion.
- Produced schema- and semantic-gate-validated Snap! XML for the Fibonacci,
  FizzBuzz, fractal-tree, proper-tail-calls, and square examples.

These results demonstrate technical feasibility for selected constructs. They
do not yet demonstrate that SnapScript is the optimal language or prove
production-safe integration with Snap!.

See the
[ASV/Snap! side-by-side comparison](./asv-snap-comparison/README.md) for the
source and live project views captured in Snap! 12.4.6.

## Example: Recursive Fractal Tree

The prototype currently accepts and executes the following program in UCBLogo:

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
    draw tree of 60 with 4
end
```

This example is useful because it exposes the proposed spoken vocabulary,
custom procedures, local state, recursion, arithmetic, control flow, and turtle
geometry in a compact script. It is also an important boundary test: UCBLogo
executes it now, while ASV-to-Snap!-XML lowering does not yet convert its
custom definition and recursive calls.

## Problems Identified

The prototype syntax is ahead of the conversion layer. The fractal-tree
program parses and executes in UCBLogo, but cannot yet become Snap! XML
because the XML compiler does not lower custom definitions or recursive calls.

Real Snap! projects also contain custom blocks, scopes, variables, lists,
rings, comments, media, references, geometry, and metadata. Any production
representation must preserve this information exactly or report unsupported
content loudly. A visually convincing text view is not enough.

## Approach and Rationale

The experiment separates:

1. **Language recognition:** Peggy defines what SnapScript accepts.
2. **Rapid semantic testing:** UCBLogo executes realistic examples so the
   language can be challenged early.
3. **Future production authority:** Snap!'s live Morphic block tree remains
   authoritative.

Using UCBLogo is a way to explore the idea quickly, not a proposal to replace
Snap!, Morphic, or the existing execution model. The approach exposes language
and accessibility questions before committing to a larger integration.

The planned production path requires lossless XML/AST representation and
sidecar metadata before broader spoken vocabulary, accessibility claims, or
agent integration. That is slower initially but safer: unsupported
information must be preserved or reported, never dropped silently.

## Process

The work has followed test-driven, evidence-based iteration:

- state the intended language contract and executable grammar separately;
- add parser fixtures before broadening behavior;
- exercise realistic recursive programs in UCBLogo;
- validate generated XML structurally and semantically;
- use converter failures to identify exact unsupported boundaries;
- verify the Web preview in a real browser rather than relying only on Node
  tests; and
- record design rationale and remaining limitations.

## Questions for Expert Review

Mike and Brian should evaluate:

- whether the spoken syntax is clear and learnable;
- whether `end`, `next`, `text ... end text`, variable wording, custom-call
  slots, and spoken operators are appropriate;
- whether the language handles ambiguity and pronunciation without hidden
  punctuation;
- whether the representation can support both beginners and real Snap!
  projects;
- whether lossless conversion and a Morphic bridge are the correct production
  goals; and
- whether the educational and accessibility value justifies continued
  development.

Substantial refinement—or reconsideration—is expected. The prototype is
evidence for discussion, not a claim that the design is settled.

## Recommended Next Steps

1. Review the interactive preview and runnable examples.
2. Critique the v0.1 language specification and identify constructs or
   educational practices the prototype gets wrong.
3. Establish lossless XML/AST and sidecar requirements.
4. Add generic block fallback, custom blocks, lists, rings, scopes, and
   metadata.
5. Require canonical round trips and live-Morphic equivalence across the
   29-project corpus.
6. Conduct VoiceOver, NVDA, keyboard, and voice-input evaluation.
7. Only after these gates should SnapScript be connected to the larger Snap!
   tutoring-agent workflow, where proposals can be generated, reviewed
   accessibly, validated, and safely applied as partial edits.

## References

- [SnapScript Web preview][preview]
- [Snap Agent repository][repository]
- [Accessible Script View research study][research]
- [Snap! Script Language Specification][specification]
- [UCBLogo SnapScript Interpreter Design Record][design-record]
- [Accessible Script View Roadmap][roadmap]
- [Full Script Round-Trip Acceptance Plan][round-trip-plan]
- [Snap! Tutoring Agent Architecture and MVP Plan][agent-plan]
- [SnapScript UCBLogo preview branch][preview-branch]
- [SnapScript preview deployment workflow][preview-workflow]

[preview]: https://n1ywb-1.github.io/ucblogo-code/snapscript/
[repository]: https://github.com/n1ywb-1/snap-agent
[research]: https://github.com/n1ywb-1/snap-agent/blob/master/research/2.%20Research%20Study_%20Accessible%20Script%20View%20(Logo-Style)%20for%20Snap!%20(1).md
[specification]: https://github.com/n1ywb-1/snap-agent/blob/master/docs/6.%20Snap!%20Script%20Language%20Specification_%20Accessible%20Script%20View.md
[design-record]: https://github.com/n1ywb-1/snap-agent/blob/master/docs/7.%20UCBLogo%20SnapScript%20Interpreter%20Design%20Record.md
[roadmap]: https://github.com/n1ywb-1/snap-agent/blob/master/plans/Accessible%20Script%20View%20Roadmap.md
[round-trip-plan]: https://github.com/n1ywb-1/snap-agent/blob/master/plans/Full%20Script%20Round-Trip%20Acceptance%20Plan.md
[agent-plan]: https://github.com/n1ywb-1/snap-agent/blob/master/plans/Snap%20Tutoring%20Agent%20Architecture%20and%20MVP%20Plan.md
[preview-branch]: https://github.com/n1ywb-1/ucblogo-code/tree/snapscript-preview
[preview-workflow]: https://github.com/n1ywb-1/ucblogo-code/blob/snapscript-preview/.github/workflows/deploy-snapscript.yaml

<!-- Co-authored by GitHub Copilot. Scope: SnapScript executive summary. Model and reasoning-effort setting unavailable. Energy (kWh) and CO2: unavailable. -->
