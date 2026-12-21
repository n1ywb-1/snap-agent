# NCR #2 Test Plan

## Stage Gate

- Stage: Test Plan
- Repository: `n1ywb-1/snap-agent`
- Worktree: `/home/jeff/ucblogo-copilot/snap-agent`
- Branch: `master`
- Base revision: `dfc5fbc2f3483a7ca6b4ddc20fabe1653409aab2`
- Historical target revision: `762bda2eef7eca929341eed383c2a99de7cdbc70`
- Canonical evidence: [n1ywb-1/snap-agent issue #2](https://github.com/n1ywb-1/snap-agent/issues/2), NCR #2, `blocked-andon`
- Permission: Test Plan edit only
- Current status: implementation, commit, push, PR, NCR closure, and Andon clearing are not authorized

## Canonical Task Preflight Card

- Repository identity: `n1ywb-1/snap-agent`
- Repository path: `/home/jeff/ucblogo-copilot/snap-agent`
- Worktree path: `/home/jeff/ucblogo-copilot/snap-agent`
- Branch: `master`
- Exact base SHA: `dfc5fbc2f3483a7ca6b4ddc20fabe1653409aab2`
- Dirty state: clean before this Test Plan artifact
- Target artifacts:
  - `scripts/accessible-script-to-xml.ts`
  - `scripts/test-accessible-script-to-xml.ts`
  - `scripts/snap-gate.ts`
  - `scripts/test-snap-gate.ts` only if a dedicated gate CLI test is selected
  - `package.json` only if test-runner wiring requires it
- Allowed files: the implementation target artifacts listed above; this Test Plan artifact is allowed in Test Plan stage
- Excluded/protected files:
  - `scripts/snap-agent.ts`
  - `--no-manifest` behavior
  - grammar and language specification
  - generated XML, Logo, and example artifacts
  - host-repository files
  - commits, pushes, and pull requests
- Edit permission: Test Plan only
- Commit permission: none
- Push permission: none
- PR permission: none
- Required skills/instructions: `safe-bash-ucblogo`; Development Orchestration contract
- Current task/stage/revision: NCR #2 / Test Plan / `dfc5fbc2f3483a7ca6b4ddc20fabe1653409aab2`
- Verification evidence:
  - `762bda2eef7eca929341eed383c2a99de7cdbc70` is an ancestor of `master`
  - `dfc5fbc2f3483a7ca6b4ddc20fabe1653409aab2` is the exact current `master` HEAD
  - `master` contains both commits
  - the worktree is clean before the Test Plan artifact

## Canonical Scope Guard Card

- Active scope: define and verify focused red tests for ASV hat/loop scope and expression repeat counts, plus `snap-gate` dash stdin
- Active/historical evidence:
  - Active: issue #2, its accepted Plan comments, and current `master` at `dfc5fbc2f3483a7ca6b4ddc20fabe1653409aab2`
  - Historical only: `762bda2eef7eca929341eed383c2a99de7cdbc70`, retained only because it is both an ancestor and the issue's earlier target revision
- Allowed files:
  - no implementation edit in Test Plan
  - implementation will be limited to the five target artifacts only after separate approval
  - this Test Plan artifact is an allowed stage deliverable
- Excluded files:
  - `scripts/snap-agent.ts`
  - `--no-manifest`
  - grammar/specification
  - generated XML, Logo, and example artifacts
  - host-repository files
  - Git history
- Protected files/hunks: all unrelated repository files and all hunk changes outside the allowed implementation list
- Stop conditions:
  - revision or worktree mismatch
  - scope drift or protected-hunk change
  - setup, syntax, stale-artifact, or infrastructure failure presented as red evidence
  - missing independent review or QA
  - active NCR/Andon defect
- Human approval boundaries:
  - explicit approval is required for this Test Plan before implementation
  - source implementation approval is not granted
  - commits, pushes, and PR publication require separate authority
- Expected staged-diff shape: this Test Plan artifact only; implementation later, if approved, is limited to one ASV stream and one CLI stream

## Canonical Evidence Identity Card

- Repository identity (exact owner/name): `n1ywb-1/snap-agent`
- Worktree path (exact): `/home/jeff/ucblogo-copilot/snap-agent`
- Branch (exact): `master`
- Exact artifact or commit/hash: `plans/NCR-2 Test Plan.md`, canonical SHA-256 excluding this identity-hash line `9076f586c05fe98e61aa2de493c7d7ca8613f31b8e087beeec34b1d321257a2f`
- Target scope (exact files/hunks/stage): Test Plan only; no implementation hunk
- Target revision (exact SHA or hash): `dfc5fbc2f3483a7ca6b4ddc20fabe1653409aab2`
- Commands/results:
  - `npm test`: PASS
  - `npx tsc --noEmit`: PASS from the repository root
  - green `set`/`say`: exit 1, `Unsupported custom call "answer" with 0 inputs`
  - hat assigned and loop variables: exit 1, `Unsupported custom call "limit" with 0 inputs`
  - variable repeat: exit 1, `Unsupported repeat count; expected "number"`
  - compound repeat: exit 1, `Unsupported repeat count; expected "number"`
  - dash stdin: exit 1, `Unknown or incomplete argument: -`
  - file input control: exit 0 with valid JSON and Jing/semantic success
  - implicit stdin control: exit 0 with valid JSON and Jing/semantic success
- Checker/role: Development Orchestrator
- Verdict: Test Plan evidence complete; implementation blocked pending human approval
- Approval state: pending
- Linked NCR or N/A: [n1ywb-1/snap-agent#2](https://github.com/n1ywb-1/snap-agent/issues/2), NCR #2, `blocked-andon`
- Timestamp (UTC): `2026-12-21T19:20:00Z`

## Setup and Teardown

1. Work from `/home/jeff/ucblogo-copilot/snap-agent`.
2. Verify `git rev-parse HEAD` equals `dfc5fbc2f3483a7ca6b4ddc20fabe1653409aab2`.
3. Verify `git status --porcelain=v1 --untracked-files=all` is empty before any Test Plan edit.
4. Use each ASV fixture as an explicit temporary file or passed input stream; no generated XML or fixture file is retained in repository source.
5. Verify `jing` is available before gate tests:

   ```sh
   command -v jing
   ```

   A missing Jing binary is infrastructure failure, not red evidence.
6. Use `examples/square.xml` as the positive gate fixture. Its source is already a valid repository XML fixture and does not require copying or generated changes.
7. Run gate file, implicit stdin, and dash stdin cases in isolated shell invocations.
8. Clean any temporary files and verify the repository remains unchanged after each red or control run.

## ASV Red Cases

The red fixtures below are compact source inputs for future assertions. They are not implementation code and are not to be added as generated artifacts.

### TP-ASV-1: Green-flag `set` followed by `say`

Source:

```text
when green flag clicked
    set answer to 42
    say answer
end
```

Parser/setup assertion:

- The parser returns one `hatScript` whose `body` contains `set` and `say` nodes.
- A failure to parse, missing Node.js module, missing template, or missing DOM dependency is setup failure, not red evidence.

Expected XML green assertion:

- The hat script contains `doDeclareVariables` with a literal `answer`.
- The hat script contains `doSetVar` with literal `answer` and a numeric literal `42`.
- The `say` block contains a `<block var="answer">` child rather than a custom call.

Intended-red observation:

```text
Unsupported custom call "answer" with 0 inputs.
exit=1
```

Red command:

```sh
node scripts/test-accessible-script-to-xml.ts
```

Pass criterion in implementation:

- Exit 0.
- `doDeclareVariables`, `doSetVar`, and variable `answer` appear in the exact XML relationships described above.

### TP-ASV-2: Hat assigned-variable and loop-variable declarations

Source:

```text
when green flag clicked
    set limit to 3
    for index from 1 to limit
        say index
    end
end
```

Parser/setup assertion:

- The parser returns a hat containing `set` and `for` nodes.
- It resolves `limit` and `index` as declared variables, not custom calls.

Expected XML green assertions:

- The hat script starts with `doDeclareVariables`.
- Its local list contains literals `limit` and `index`.
- The `doFor` block names `index` and lowers `limit` as `<block var="limit">`.
- The `say` block lowers `index` as `<block var="index">`.
- The declaration may appear as one declaration block or the existing declaration shape, provided both names are declared in the hat script.

Intended-red observation:

```text
Unsupported custom call "limit" with 0 inputs.
exit=1
```

Red command:

```sh
node scripts/test-accessible-script-to-xml.ts
```

Pass criterion in implementation:

- Exit 0.
- Both assigned and loop variables are declared and resolved in the hat context.

### TP-ASV-3: Variable repeat count

Source:

```text
when green flag clicked
    set count to 3
    repeat count
        move 10 steps
    end
end
```

Expected XML green assertion:

- `doRepeat` receives a `<block var="count">` as its value input.
- `doRepeat` remains followed by a `<script>` containing `forward`.
- `count` is declared by the hat and not emitted as a custom call.

Parser/setup assertion:

- The parsed hat contains `set count to 3` and `repeat count`.
- The repeat node's `count` field is a variable expression named `count`.
- A parser or fixture assertion failure is setup failure, not repeat-lowering red evidence.

Intended-red observation:

```text
Unsupported repeat count; expected "number".
exit=1
```

Red command:

```sh
node scripts/test-accessible-script-to-xml.ts
```

Pass criterion in implementation:

- Exit 0.
- The first meaningful child of `doRepeat` is `<block var="count">`.

### TP-ASV-4: Compound-expression repeat count

Source:

```text
when green flag clicked
    set count to 2
    repeat count plus 1
        move 10 steps
    end
end
```

Expected XML green assertion:

- `doRepeat` receives `reportVariadicSum` or the canonical existing sum reporter.
- The sum reporter contains `<block var="count">` and literal `1`.
- `doRepeat` remains followed by a `<script>` containing `forward`.

Parser/setup assertion:

- The parsed hat contains `set count to 2` and `repeat count plus 1`.
- The repeat node's `count` field is a binary expression with operator `plus`, left variable `count`, and right number `1`.
- A parser or fixture assertion failure is setup failure, not compound-expression lowering red evidence.

Intended-red observation:

```text
Unsupported repeat count; expected "number".
exit=1
```

Red command:

```sh
node scripts/test-accessible-script-to-xml.ts
```

Pass criterion in implementation:

- Exit 0.
- The repeat value input is a binary-expression reporter containing the variable and literal inputs.

## Snap-Gate Red and Control Cases

The gate harness must use a temporary copy or stream of a known-valid XML document. `examples/square.xml` is the positive control.

### TP-GATE-1: Dash stdin

Command:

```sh
node scripts/snap-gate.ts --schema snap.rnc --manifest snap-10.manifest.json --json - < examples/square.xml
```

Intended-red observation:

```text
Unknown or incomplete argument: -
exit=1
```

Green assertion:

- Exit 0.
- `parseError` is null.
- Jing `ok` is true.
- Semantic `ok` is true.
- Output is otherwise identical to the implicit-stdin control.

### TP-GATE-2: Implicit stdin control

Command:

```sh
node scripts/snap-gate.ts --schema snap.rnc --manifest snap-10.manifest.json --json < examples/square.xml
```

Green assertion:

- Exit 0.
- `parseError` is null.
- Jing `ok` is true.
- Semantic `ok` is true.

### TP-GATE-3: File-input control

Command:

```sh
node scripts/snap-gate.ts --schema snap.rnc --manifest snap-10.manifest.json --json examples/square.xml
```

Green assertion:

- Exit 0.
- `parseError` is null.
- Jing `ok` is true.
- Semantic `ok` is true.
- Output disposition matches implicit and dash stdin for the same XML.

The gate test harness must add no `--no-manifest` behavior and must preserve positional file parsing and implicit stdin when `-` is absent.

## Red-Evidence Credibility

- `npm test` passes before implementation.
- `npx tsc --noEmit` passes from the repository root.
- The ASV red inputs parse and reach lowering or scope resolution; they do not fail in grammar parsing.
- The ASV variable and compound-repeat cases fail on `requireNumber`, which is the identified lowering defect.
- The dash stdin case fails in `parseArgs` before XML/Jing/semantic infrastructure runs.
- Jing and valid XML infrastructure are separately established by file-input and implicit-stdin controls, both exit 0.
- No repository file changed during the reproduction.

## Test-Runner Handoff

Add assertions to `scripts/test-accessible-script-to-xml.ts` for TP-ASV-1 through TP-ASV-4.

For each TP-ASV-1 through TP-ASV-4 green XML result:

- Write the generated XML to one temporary file.
- Run `snap-gate.ts --schema snap.rnc --manifest snap-10.manifest.json --json <temporary-path>`.
- Assert exit 0 and parse JSON output from stderr.
- Assert `parseError` is null, `jing.ok` is true, and `semantic.ok` is true.
- Remove the temporary file in `finally`; generated XML remains outside the repository.

For the gate stream, add a dedicated `scripts/test-snap-gate.ts` using Node's existing `assert`, `spawn`, temporary-file, and cleanup patterns:

- TP-GATE-1 uses `spawn(process.execPath, ["scripts/snap-gate.ts", "--schema", "snap.rnc", "--manifest", "snap-10.manifest.json", "--json", "-"], { cwd: repositoryRoot })`, writes `examples/square.xml` to the child stdin, captures stderr as JSON, closes stdin, waits for exit, and asserts exit 0.
- TP-GATE-2 uses the same spawn shape without `-`, writes the same XML bytes to stdin, captures JSON from stderr, and asserts exit 0.
- TP-GATE-3 passes `examples/square.xml` as the positional file.
- For TP-GATE-1 and TP-GATE-2, JSON is emitted on child stderr; parse `stderr.trim()` as JSON and compare gate disposition.
- Capture stdout and stderr separately; do not treat stdout or a missing child process as gate JSON.
- Use one temporary directory and `finally` cleanup.
- Verify `jing` availability and return a setup failure if unavailable; do not record a missing binary as intended red.

Package wiring is conditional:

- If `scripts/test-snap-gate.ts` is selected, add `test:snap-gate: node scripts/test-snap-gate.ts`.
- Add `test:snap-gate` to `test` or otherwise wire the script into the existing test sequence only in that implementation pass.
- Do not add package wiring that only documents or replaces behavior.

## Acyclic Implementation Map

```text
TP-0 Test Plan approval
  |
  +--> ASV-1 add TP-ASV-1 through TP-ASV-4 red assertions
  |      owner: ASV implementation worker
  |      file: scripts/test-accessible-script-to-xml.ts
  |      prerequisites: TP-0
  |      readiness: ready now
  |      focused check: npm run test:asv-xml
  |      output: intended-red ASV evidence
  |
  +--> ASV-2 hat scope lowering
  |      owner: ASV implementation worker
  |      file: scripts/accessible-script-to-xml.ts
  |      prerequisites: ASV-1
  |      readiness: blocked by ASV-1 red evidence
  |      focused check: npm run test:asv-xml
  |      output: TP-ASV-1 and TP-ASV-2 green
  |
  +--> ASV-3 repeat expression lowering
  |      owner: ASV implementation worker
  |      file: scripts/accessible-script-to-xml.ts
  |      prerequisites: ASV-1
  |      readiness: blocked by ASV-1 red evidence
  |      serial-only: ASV-2 and ASV-3 share the lowering file
  |      focused check: npm run test:asv-xml
  |      output: TP-ASV-3 and TP-ASV-4 green
  |
  +--> CLI-1 add TP-GATE-1 through TP-GATE-3 assertions
  |      owner: CLI implementation worker
  |      files: scripts/test-snap-gate.ts and optional package.json
  |      prerequisites: TP-0
  |      readiness: ready now
  |      focused check: npm run test:snap-gate
  |      output: intended-red dash stdin evidence
  |
  +--> CLI-2 accept exact "-" as stdin
         owner: CLI implementation worker
         file: scripts/snap-gate.ts
         prerequisites: CLI-1
         readiness: blocked by CLI-1 red evidence
         focused check: npm run test:snap-gate
         output: TP-GATE-1 through TP-GATE-3 green
  |
  +--> AGG-1 aggregate regression and review
           prerequisites: ASV-2, ASV-3, CLI-2
           integration owner: Development Orchestrator
           review owner: fresh Development Reviewer
           commands: npm test, npx tsc --noEmit, npm run test:ucblogo
           output: cumulative evidence and code-review handoff
```

ASV-2 and ASV-3 are independent logical packets but serialize on the shared lowering file and must be integrated by one owner to avoid overlapping edits. ASV and CLI streams may run concurrently because the production files are separate. The critical path is Test Plan approval -> red assertions -> ASV and CLI green fixes -> aggregate QA/code review.

## Exact Acceptance Criteria

- TP-ASV-1 compiles and declares `answer`, assigns 42, and says the variable.
- TP-ASV-2 declares hat assigned and loop variables and resolves `limit` and `index`.
- TP-ASV-3 lowers a variable repeat count to `<block var="count">`.
- TP-ASV-4 lowers a compound repeat count to a sum expression containing `count` and 1.
- TP-GATE-1 accepts exact `-` and reaches the same valid gate disposition as TP-GATE-2.
- TP-GATE-2 implicit stdin remains unchanged.
- TP-GATE-3 file input remains unchanged.
- Existing ASV, grammar, gate, typecheck, and UCBLogo behavior remains green.
- No `--no-manifest`, grammar/specification, generated asset, example artifact, or host-repository change occurs.

## Regression Commands

```sh
npm run test:grammar
npm run test:asv-xml
npm test
npx tsc --noEmit
npm run test:snap-gate
npm run test:ucblogo
git status --porcelain=v1 --untracked-files=all
git diff --stat
git diff -- scripts/accessible-script-to-xml.ts scripts/test-accessible-script-to-xml.ts scripts/snap-gate.ts scripts/test-snap-gate.ts package.json
```

The gate test command is required only if test wiring is implemented; before implementation, `npm run test:snap-gate` does not exist and must not be reported as setup red.

## Upstream Maintainer Brief

- Hat assignments and loop variables remain usable in `say`, `for`, and repeat expressions.
- Repeat counts accept variables and compound expressions instead of requiring numeric literals.
- The implementation scope is limited to ASV lowering and `snap-gate` argument parsing.
- Existing ASV/XML, gate, TypeScript, and UCBLogo checks provide compatibility coverage.
- Residual risk is limited to XML shape and CLI input-disposition compatibility; grammar, manifest policy, generated assets, and `--no-manifest` remain unchanged.
