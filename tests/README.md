# Accessible Script View Test Evidence

Accessible Script View tests report four conformance levels:

1. **Syntax:** Peggy accepts valid source and rejects invalid boundaries.
2. **Typed AST:** accepted source produces the intended semantic node graph.
3. **Codec:** ASV, XML, and preservation metadata convert without loss.
4. **Live Snap!:** the conversion preserves real Morphic and runtime behavior.

Passing a lower level does not imply passing a higher level.

## Related documents

- [Repository overview](../README.md)
- [Implementation guide](../README-AGENT.md)
- [Executive summary](../docs/snapscript-executive-summary.md)
- [Program master plan](../plans/Snap%20Accessibility%20Agent%20Program%20Master%20Plan.md)
- [Language specification](../docs/6.%20Snap!%20Script%20Language%20Specification_%20Accessible%20Script%20View.md)
- [ASV roadmap](../plans/Accessible%20Script%20View%20Roadmap.md)
- [Round-trip acceptance plan](../plans/Full%20Script%20Round-Trip%20Acceptance%20Plan.md)
- [Human-centered evaluation plan](../plans/Snap%20Accessibility%20Human-Centered%20Evaluation%20Plan.md)
- [Side-by-side Snap! comparison](../docs/asv-snap-comparison/README.md)

## Current fixtures

| Fixture | Evidence |
| --- | --- |
| `grammar-valid.asv` | Broad showcase syntax is accepted by Peggy. It does not verify typed AST nodes, semantics, or lowering. |
| `grammar-invalid-call-and.asv` | `and` is rejected as a custom-call input separator. |
| `grammar-invalid-list-separator.asv` | `also` is rejected as a list separator. |
| `grammar-invalid-text-end.asv` | Text lacking `end text` is rejected. |
| `grammar-invalid-block-end.asv` | A nested control block lacking `end` is rejected. |
| `asv-to-xml-valid.asv` | One green-flag script containing pen state, repeat, move, and turn lowers to validated Snap! XML. |
| `examples/*.asv` | The five checked-in example programs compile and pass the Snap! schema and semantic gates. |
| `examples/fibonacci.asv` | Recursive Fibonacci reporter executes through generated native UCBLogo procedures. |
| `examples/fizzbuzz.asv` | Loops, chained conditionals, arithmetic, and text execute in the Logo POC. |
| `examples/fractal-tree.asv` | Recursive turtle branches draw and return to the origin. |
| `examples/proper-tail-calls.asv` | A 50,000-deep tail call completes without stack growth failure. |

## Current commands

```sh
npm run test:grammar
npm run test:asv-xml
npm run test:snap-gate
npm test
```

`npm test` proves grammar fixtures, the narrow ASV-to-XML POC, and the focused
gate CLI input modes. It does not run a full XML-to-ASV round trip, a
29-project corpus gate, a partial-edit test, or a live Morphic test.

## Missing focused coverage

Add fixtures by construct family before broadening the compiler:

- typed AST shape and semantic resolution;
- custom-call positional and named aliases;
- custom arity and scope errors;
- variable-versus-literal resolution;
- text literals containing keywords and trailing spaces;
- negative, decimal, spoken, and localized numerals;
- lists, rings, contexts, refs, and closures;
- selector-by-selector XML lowering and printing;
- canonical-profile byte stability;
- one-construct partial edits;
- XML sidecar and DOM equivalence;
- live Morphic and runtime equivalence.

Keep the broad showcase fixture for smoke coverage, but add feature-local
fixtures whose failures identify one construct and one conformance level.

<!-- Co-authored by GitHub Copilot. Scope: Accessible Script View test evidence documentation. Model and reasoning-effort setting unavailable. Elapsed wall-clock time: 8m 27s (partial documentation-refactor interval). Energy (kWh) and CO2 unavailable. -->
