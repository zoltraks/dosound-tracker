# Testing Strategy

## Clean Build Definition

A clean build means **zero errors and zero warnings** across all verification steps:

- **TypeScript compilation** (`npm run typecheck`) must pass with no errors.
- **Linting** (`npm run lint`) must produce no errors and no warnings.
- **Formatting** (`npm run format`) must be applied to all source files.
- **Build** (`npm run build`) must complete successfully with no errors.
- **Tests** (`npm test`) must all pass.

`npm run format` rewrites every file Prettier recognises across the whole tree, including restricted directories such as `docs/report/` and `docs/refactoring/`. Formatting changes it makes in restricted directories are an accepted side effect of the loop and must not be reverted. When a restricted file must stay byte-identical, run `npx prettier --write` on explicit paths instead of `npm run format`.

When the tree carries foreign in-flight files outside the restricted directories, the format step must quarantine them rather than rewrite them: inventory them first, then either format explicit owned paths or snapshot and byte-restore them immediately after a required whole-tree run. Byte restoration is verified by hash or byte comparison. The completion report names any foreign formatting difference that remains; it is never silently folded into the change set.

Any warning from linting, including React Hook dependency warnings, must be resolved before the build is considered clean.

**Audio-Critical Linting Exception**

The `SPECIFICATION.md` document identifies specific linting warnings that are intentional and must not be fixed because they preserve audio timing stability. These warnings are accepted as part of the clean build:

- React Hook dependency warnings in audio-critical paths
- `setState` in effect warnings in audio-critical paths
- `useCallback` wrapping warnings in audio-critical paths

These exceptions apply only to code paths documented in `SPECIFICATION.md`. All other linting warnings must be resolved.

## Security Audit

The verification loop covers **code correctness and build quality**: typecheck, lint, build, and test. It does **not** include `npm audit`.

`npm audit` checks for known security vulnerabilities in external dependencies. It is a separate security review step, not a code quality check. It is not part of the standard verification loop because:

- It evaluates third-party packages, not project code.
- Some vulnerabilities are in devDependencies that do not ship to end users.
- Transitive dependency vulnerabilities may not have immediate fixes.
- Forcing `npm audit fix` can introduce breaking changes in unrelated packages.

`npm audit` **must** be run before version bumps. See `VERSIONING.md` for the security review procedure.

## Pre-Change Baseline

Before any code change — whether a new feature, bug fix, or refactoring — run the full verification loop to establish a known-good baseline. Do not begin modifying source code until the baseline passes with zero errors and zero warnings. This ensures that any failures discovered later are caused by the current change and not by pre-existing issues.

## Post-Change Workflow

The verification loop has two modes: **targeted** (during active implementation) and **full** (at milestones).

**Targeted verification loop**

Run during implementation iterations after each code change. This is the canonical order.

```
1. Typecheck -> npm run typecheck
2. Lint      -> npm run lint
3. Format    -> npm run format
4. Build     -> npm run build
5. Test      -> npm test <targeted test pattern>
6. Fix       -> address every error and warning
```

Run only the tests that cover the code being modified. Use a test file path or pattern to limit scope (for example `npm test src/utils/song/songParser` or `npm test -- test/utils/`).

**Full verification loop**

Run the complete suite with `npm test` (no pattern) at these milestones:

- Before the first code modification of any task (pre-change baseline).
- When finishing an implementation.
- After any refactoring.
- Before bumping the version.
- When asked for a production ready build or clean build.

**Repeat until clean**

- If any step produces errors or warnings, fix them immediately.
- Re-run all steps after each fix.
- Work is only finished when steps 1 to 5 pass with zero errors and zero warnings.

**When the verification loop is required**

Run the verification loop only when source code, configuration, or test files are modified. Do not run it for documentation-only changes (for example creating or updating change request documents, implementation plans, refactoring proposals, refactoring assessments, or guideline files). The loop is required:

- Before the first code modification, to establish a known-good baseline.
- After each code change iteration.
- After finishing implementation or refactoring.
- Before version bumping — followed by `scripts/release-check.sh`, the release gate that enforces the documentation-state preconditions recorded in `VERSIONING.md`.
- When explicitly asked for a production-ready build.

**Test failures are not optional**

All test failures must be fixed before the work is considered complete. This includes:

- Failures caused by the current change — fix the code or update the test.
- Failures that existed before the current change — fix them now. Do not leave broken tests in the suite.
- Flaky or timing-dependent failures — make the test deterministic or remove it.

The phrase "pre-existing failure" is not a valid reason to skip fixing. A test suite with failing tests is not clean.

**Attributing failures to in-flight work**

When the working tree carries changes outside the current change set, a failure in a file the change did not touch is attributed by diff - confirm the failing files carry foreign edits, then report them separately with that evidence. The suite is still not clean while they stand and the report never claims green; foreign failures are escalated to their owner rather than silently fixed inside an unrelated change.

## Verification Options

Under the `verification-options` extension, verification depth is selected per change from a named menu rather than implied:

| Option               | What it covers                                                               | Select when                                         |
| -------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------- |
| Completeness check   | Plan coverage, standards compliance, and documentation completeness          | Always available - the default for routine changes  |
| Test-suite run       | The repository's recorded suite and failure classification                   | Code changed and a suite exists                     |
| Code review          | Correctness-focused review of the diff                                       | Behavior-critical or externally visible changes     |
| Pragmatic review     | Over-engineering, scale fit, and unnecessary complexity                      | Substantial additions or restructuring              |
| Production readiness | Deployment blockers, configuration, error handling, and operational concerns | Changes that reach production or release candidates |
| Reality check        | Claimed-versus-actual completion: error paths and end-to-end behavior        | Ambiguous scope or prior verification disputes      |

The selected options are recorded with their outcomes and evidence in the change's completion record - the window review under `version-window` work, the session report for ad-hoc work. `template/verification-report-template.md` is the report skeleton when a durable report is recorded.

**Independent verification**

Under the `independent-verification` extension, each review-class option - code review, pragmatic review, production readiness, and reality check - is executed by a reviewer other than the implementer. The recorded model: the project owner (the user) is the reviewer and the AI agent is the implementer. The mechanical options - completeness check and test-suite run - may stay with the implementer.

**Geometry claims verify by measurement**

A CSS layout-geometry fix is not verified by the automated loop alone - typecheck, lint, and tests cannot see a one-pixel flex drift. Measure the running build across the reported state transitions with the reporter's configuration (viewport and settings seeded per `TOOLING.md`), because defaults may not reproduce the defect. A plan's manual-confirm step remains an obligation of the implementer, not a handoff to the reporter - the 2026-11-18 playlist shift shipped "verified" while its dominant cause (`.track-line.current` margin flip propagating through `.left-column`'s min-content floor) stayed unfixed until live measurement exposed it.

## Runnable Artifact

Under the `runnable-artifact` extension, a change may not be called verified until the shipped entrypoints run a live slice:

- Web bundle `dist/` - served by `npm run preview` on port 8008 - the recorded live slice is the Playwright smoke suite `npm run test:e2e`.
- Electron bundle - `npm run electron:preview` launches the packaged app - production-ready builds prove the `release/` artifacts exist and postdate the sources.

Recorded substitutions: the smoke suite substitutes a manual launch for routine changes - the Electron launch is required only when `electron/`, the build configuration, or packaging changes.

## Lessons Loop

Under the `lessons-loop` extension, the lessons record is `docs/lesson/` plus the rules institutionalized into the owning documents per the Session Review convention in `WORKFLOW.md`. The record is consulted before implementation and before verification planning - a wound that produced a rule is honored by following that rule.

## Test Data Locations

All test data, fixtures, and scratch files live under `work/` at the repository root. Never place temporary files in `src/`, in uncommitted `test/fixtures/` subdirectories, or in the repository root.

Committed fixtures live in `test/fixtures/`. Personal scratch files live in `work/`, which is git-ignored.

**Emitted-YAML golden files**

Emitted YAML is a file-format contract: the same in-memory data must produce the same text. `test/utils/yaml/yamlEmission.test.ts` pins the exact emitted bytes of every YAML saver - song, instrument, settings, MIDI configuration, and clipboard - against golden files under `test/fixtures/emission/`, using `toMatchFileSnapshot` so the comparison is the emitted string, not a parsed value.

Golden files regenerate through `vitest --update` or first run. Regeneration re-baselines the format contract - run it only deliberately, and review the emitted diff the way a save-format change is reviewed. `test/fixtures/emission/` is exempt from `npm run format` through `.prettierignore` - a formatting pass must never rebase emitted bytes.

**Production Build Test Constraints**

For production-ready builds, unit tests must not reference files outside the `test/` directory. Tests must be self-contained and cannot depend on the `work/` directory or any other external paths that may not exist in production environments. If a test needs to write temporary files for debugging purposes, it must clean them up using try/finally blocks and should be removed or converted to a pure in-memory test before production builds.

## Test Output

Minimize console output when tests pass. Debugging output such as `console.log` must only appear when tests fail to keep the test run clean and readable.

All console.log statements in tests must be wrapped in try-catch blocks around assertions to ensure they execute only on failure. This is a mandatory rule for all test files.

Example:

```typescript
try {
  expect(actual).toEqual(expected);
} catch (error) {
  console.log('Debug info:', data);
  throw error;
}
```

This preserves valuable diagnostic information for debugging while keeping successful test runs quiet.

## Test Types

**Unit Tests**

Cover pure functions and isolated classes.

- Song YAML parsing and serialisation round-trip.
- Emitted-YAML byte equivalence against golden files.
- YM2149 register calculation and frequency conversion.
- Export format generation (assembly, binary, VGM, WAV, MAX, MOD, MIDI).
- Instrument utility functions.
- Keyboard note mapping.
- MIDI configuration parsing.
- Formatters and hex formatting.
- Envelope panel utilities.
- Track panel utilities.
- File picker utilities.
- Edit history stack operations.

**Component Tests**

Verify React components in isolation.

- Track panel note editing and rendering.
- Piano keyboard interaction.
- Color picker selection.
- File picker modal interaction.
- Command panel navigation.

**Integration Tests**

Verify hook and engine interactions.

- Data management hook: song and instrument CRUD with localStorage persistence.
- MIDI hook: device selection and message processing.
- Modal state hook: open and close transitions.
- Message system: user feedback flow.
- Edit history: undo and redo restore the song and instrument pair through the data management hook.

**End-to-end Tests**

Exercise critical user flows in a real browser. The specs live in `e2e/smoke.spec.ts` with shared interactions in `e2e/helpers.ts`. Each documented flow is one independent `test`.

- First launch shows the bundled song with the default instrument selected.
- Enter notes in track A and play the song.
- Create a new instrument, edit envelope, and preview.
- Export song to DOSOUND assembly format.
- Save and load a song file.
- Switch theme between dark and light.
- Open settings, change the theme, and verify persistence across a reload.
- Apply the contrast theme and text scaling from settings and verify persistence across a reload.
- Switch the sound engine to Ayumi, play, and verify playback advances.
- Export song to VGM format.
- Export song to MAX format.
- Export song to MOD format.
- Export song to MIDI format.
- Open the About modal and render the changelog document.
- Enter a note, undo it with CTRL+Z, and redo it with CTRL+Y.

**View-projection assertions seed the projection**

Track and panel counts follow the view layer, not the song's channel count: a two-chip song under the default three-track setting renders a sliding three-channel window, so an assertion expecting six panels fails on correct code. Seed `dosound-tracker-visible-tracks` to `6` or assert against the projected set before counting UI elements.

`npm run test:e2e` runs the suite against `vite preview` on port 8008, which serves `dist/` - the `pretest:e2e` script builds first, so the preview always serves the current code. The suite runs on the chromium and webkit projects - the firefox project is excluded because headless launch fails under the current macOS sandbox.

File flows wait on staged input state, not ordering: `uploadSongFile` in `e2e/helpers.ts` proves the file landed on `#song-file-input` before the spec asserts the loaded value, and downloads go through `clickAndDownload`, which arms `waitForEvent` before the triggering click. The two hidden YAML inputs are disambiguated by `id` (`song-file-input`, `instrument-file-input`) - positional selectors on `accept` attributes are ambiguous because both share `accept=".yaml,.yml"`. Post-upload value assertions carry a widened polling window for parallel-worker load; fixed `waitForTimeout` delays are not used.

**Audio-path verification requires the webkit project**

Chromium auto-resumes the `AudioContext` on the first gesture, so chromium-only runs always observe a `running` context and cannot reproduce suspended-context behavior - playback starting before `resume()` resolves, writes piling at a frozen `currentTime`, view/audio desync. Any change touching the audio path (play/stop, sequencer sync, engine startup) must also be verified under `--project=webkit`, which preserves the suspended startup state.

On Windows hosts the webkit project cannot exercise audio at all - Playwright's WebKit build ships without the Web Audio API (`window.AudioContext` is undefined, upstream `microsoft/playwright#14105`), so the two playback specs in `e2e/smoke.spec.ts` skip there through an explicit `webkit` + `win32` guard. Audio-path e2e verification therefore runs on chromium on every host and on webkit only on macOS and Linux; a Windows webkit run reports those specs as skipped, not failed.

**Assert the audible outcome, not call timing**

Timestamps on `writeRegister` or parameter-setter calls prove a call happened, not that anything rendered. Audio-path assertions check the audible result: gain-node values after stop, the `AudioContext` state timeline, `currentTime` progression during writes, and position/view agreement - a probe that counts calls can pass while the user hears silence.

**Tap the destination chain, not a dead-end branch**

The Web Audio renderer pulls only nodes reachable from `AudioContext.destination` - an `AnalyserNode` or gain connected as a leaf never processes, so a tap hung off the side measures silence regardless of the signal. Live probes tap in series: insert the tap between the node under test and its original target, or reconnect the edge through it.

**Temporary graph instrumentation restores the original edge**

A probe that rewires `a.connect(b)` through itself must reconnect `a` to `b` when removed - a tap that once consumed `merger.connect(destination)` left the whole bus silent while every unit test still passed. Verify probe removal by diffing the graph or re-measuring the un-probed path before reporting.

**Stereo claims verify by correlation on distinct content**

Mirrored or identical content on both chips cannot reveal a routing failure - both sides measure the same signal and correlation reads 1.0 either way. Seed different content per chip, capture post-bus, and compare left/right correlation: ~1.0 means the channels collapsed, a low or negative value means real separation. Confirm the seed took (resolved pan values or an active flag) before trusting the measurement - a fresh browser context carries no stored song, so a seed that assumes one silently no-ops.

**Cross-engine parity is a DSP-law claim**

Two engines accepting the same `setChannelPans` call is not parity - the internal engine's `StereoPannerNode` uses an equal-power taper while a worklet's default pan law can be linear, and folded-mono paths can differ in gain by several dB. Parity verification checks the law at every reachable value (0, 0.5, and 1 here, where equal-power coincides with the node taper) and the level path (bypass versus folded gains), on both engines with the same seed.

## Test Configuration

**Vitest**

See `vitest.config.ts` for the Vitest configuration. The configuration includes:

- jsdom environment for DOM testing.
- Setup files for localStorage and test utilities.
- Coverage provider v8 with 80% thresholds for lines, functions, branches, and statements.
- Path alias `@/` resolving to `src/`.

DOM-free suites opt into the node environment through a `// @vitest-environment node` docblock as the file's first line. This covers `test/constants/`, `test/electron/`, `test/exports/`, `test/scripts/`, `test/synth/`, and `test/workers/` in full, `test/guard/licenseAllowlist.test.ts`, the node-side `test/hooks/song/` suites (`loadInitialSong`, `songOptimize`, `songRenumber`), and the `test/utils/` files that touch no DOM API - a new pure-logic test should carry the pragma. Anything using `document`, `window.*`, `self`, DOM events, or a testing-library `render` stays on the global jsdom environment.

Node 26 prints `ExperimentalWarning: localStorage is not available` lines during `vitest` runs. This is host-runtime noise from the built-in localStorage module in worker threads, not a suite failure - the jsdom localStorage mock in `test/setup-localstorage.ts` is unaffected.

**Type checking**

- `npm run typecheck` runs `tsc -b` across the project graph: `tsconfig.app.json` covers `src/` and `test/`, and `tsconfig.node.json` covers the Vite, Vitest, and Playwright config files and `e2e/`. The same gate runs inside `npm run build` and `npm run bump`.
- `tsconfig.app.json` includes both `src/` and `test/`, so every test file must be type-clean even though `vitest` does not typecheck.
- CommonJS sources (`electron/`, `scripts/`) sit outside TypeScript's emit-free scope - ESLint is their static gate.

**Component test hygiene**

- `@testing-library/react` does not auto-cleanup in this setup. Every component test file must register `afterEach(() => cleanup())` or queries will match elements from earlier tests in the same file.
- The localStorage mock in `test/setup-localstorage.ts` reinstalls a fresh store in a `beforeEach` hook. Tests cannot rely on values persisting between test cases in the same file.
- The mock installs unconditionally, never reusing jsdom's own `localStorage` - jsdom exposes `Storage` as a legacy platform object whose named-property semantics swallow `vi.spyOn` replacements, so a spy installs without error yet never intercepts the call. Reusing the host object produced silently-unhit spies under the jsdom 30 upgrade.
- Spies and stubs for `localStorage` must target the `localStorage` object itself (for example `vi.spyOn(localStorage, 'setItem')`), never `Storage.prototype` - the installed mock is a plain object outside the prototype chain, so a prototype spy silently never intercepts.
- `localStorage` enumeration in both source and tests must use `length` and `key(index)`, never `Object.keys(localStorage)` - the installed mock is a plain object whose own enumerable keys are method names, so `Object.keys` yields `getItem`, `setItem`, and friends instead of stored data keys.
- `fetch` stubs must return the full Response surface the code under test reads - `ok`, `headers.get()`, and `text()` - not only the fields an older consumer used. A stub that omits `headers` turns a new header read into a TypeError that only surfaces as an empty-state test failure.
- Assertions on rendered or generated HTML must distinguish escaped entities from raw markup - `&quot;` inside an attribute value is safe text, not an attribute breakout. Assert on the unescaped pattern (a real quote followed by an attribute name), not on substring scans that match entity bodies.
- Synthetic keyboard and DOM events must carry `bubbles: true` and be dispatched on a real element such as `document.body` - a `new KeyboardEvent` defaults to non-bubbling, so a `window` listener never fires, and dispatching on `window` makes `event.target` an object without `closest` or `tagName`, which breaks handlers that inspect the target. A shortcut that resolves the physical key from `event.code` also needs `code` set on the synthetic event - Option+digit cases carry a symbol in `key` (`¡`, `£`) and only the code reaches the matcher.
- Assertions on expansion, truncation, or filtering must prove the code path actually ran - assert the expanded output's content, not only its bounded shape. Input that never triggers the mechanism can satisfy a bounds assertion vacuously: a step node carrying a sibling `instrument` key is not a run and never expands, so asserting "at most N steps" proves nothing.
- Assertions on serialized YAML must account for scalar normalization on round-trip - `yaml.load` strips plain-scalar surrounding whitespace, so a parse-back assertion can pass while the emitted text is still wrong. Assert on the raw output text for unquoted scalars (for example `toContain('author: Writer')`), and use the parsed document only for values the emitter guarantees to quote.
- Commit-style inputs buffer typed text locally and emit `onChange` only on a committing event - blur, Enter, or a spin-button step. A `fireEvent.change` alone exercises the buffer and never the commit; assertions on the emitted value dispatch the committing event.
- Spawned `node` subprocesses are invisible to v8 coverage - a CLI script exercised through `spawnSync(process.execPath, ...)` contributes no instrumented paths. To cover a script's `main()`, run it inside the test process: set `process.argv` (including any `--root <fixture>` the script reads), call `vi.resetModules()`, then `await import()` the script so its entry guard executes `main()` under instrumentation, and restore `process.argv` and `process.exitCode` afterward so a nonzero exit never leaks into the worker.
- Fixtures for repository tooling must live outside the repository - `git -C` and spawn-based git calls discover the parent `.git` upward, so a fixture under `work/` silently resolves the real repository. Build such fixtures in `os.tmpdir()`. Git pathspec `*` also spans `/`, so a version-matching glob like `docs/*/1.6.*` matches nested paths - test fixture history must keep unrelated `X.Y.Z` directories out of the commits the glob scans.

**Playwright**

See `playwright.config.ts` for the Playwright configuration. E2E tests live in the `e2e/` directory.

## Running Tests

**Unit and Component**

```bash
npm test
npm run test:ui
npm run test:coverage
```

**End-to-end**

```bash
npm run build
npm run test:e2e
npx playwright test --project=chromium
npx playwright test --debug
```

## Test Directory

Tests are organised under `test/` by domain:

- `test/components/` — React component tests
- `test/constants/` — constants tests
- `test/electron/` — main-process module tests
- `test/exports/` — export format module tests, mirroring `src/exports/`
- `test/guard/` — repository invariant tests (directory purity, license allowlist, utility classes)
- `test/hooks/` — custom hook tests
- `test/modals/` — modal dialog tests, mirroring `src/modals/`
- `test/scripts/` — `scripts/` tooling tests (version bump, retention sweep, artifact checksums)
- `test/synth/` — audio synthesis engine tests
- `test/utils/` — utility function tests
- `test/workers/` — Worker and AudioWorklet protocol tests
- `test/fixtures/` — committed test fixtures (song YAML files, VGM files)

`test/hooks/` and `test/utils/` mirror the domain subdirectories of `src/hooks/` and `src/utils/`: a test whose subject is one source file lives in the matching domain subdirectory, while a test covering several subjects keeps a flat name in the directory root.

**Electron module tests**

Main-process helpers live in standalone `.cjs` modules (for example `electron/permissions.cjs`) so tests can import them without loading Electron - `electron/main.cjs` requires the `electron` runtime and cannot be imported under Vitest. Tests load `.cjs` modules through `createRequire` and assert the module shape with an explicit interface, never `any`.

## Coverage Targets

The project targets 80% coverage for lines, functions, branches, and statements. Coverage thresholds are enforced in `vitest.config.ts`.

Remaining coverage gaps that may be addressed in future work:

- `src/hooks/file/useExportOperations.ts` - the eight per-format export handlers sit near half coverage; the shared scaffolding is tested
- `src/utils/panel/modalRendering.ts` - modal render helpers, most lines uncovered
- `src/hooks/audio/useAudioSetup.ts` - engine creation and waiter paths partially covered
- `src/components/piano/PianoKeyboard.tsx` — interaction and playback branches
- `src/hooks/song/useTrackOperations.ts` — residual hook logic branches
- `src/components/playlist/PlaylistPanel.tsx` — line-interaction internals
- `src/utils/markdown/markdown.ts`, `src/utils/song/songParser.ts`, `src/hooks/ui/useUiStore.ts` — scattered edges

The remaining uncovered branches are mostly defensive guards unreachable through the public surface (absent optional callbacks, unreachable `typeof` fallbacks, constant-flag blocks, and fetch cancellation races).

The coverage gate includes executable TypeScript and TSX under `src/`, including modules the suite never imports. Declaration files contain no runtime code. Individual type-only files and entry points excluded from the gate have a reason in `vitest.config.ts`.

The gap list is a claim about the tree - a change that adds or retires suites updates it in the same change set, so a later record never plans against stale gaps.

`npm run test:coverage` passes the configured 80% thresholds and is an enforceable gate.

**Line-level gap maps need the `json` reporter**

`--coverage.reporter=json-summary` writes only per-file percentages to `coverage/` and does not regenerate `coverage-final.json`. Targeted gap analysis - which statements and branch arms stay uncovered - needs `--coverage.reporter=json` alongside it so `coverage-final.json` carries the per-line detail. The `text` table also omits files at 100 percent on every axis, so a module missing from the printed table is fully covered, not uncovered - `coverage-final.json` is the source for exact per-file figures.

**Geometry and frame-driven hook tests stub the platform**

jsdom reports zero for `offsetHeight`, `clientHeight`, and `scrollHeight`, and its `scrollTop` does not lay out - scroll-geometry assertions define those properties per element with `Object.defineProperty` and give `scrollTop` a writable own property where exact values matter. `requestAnimationFrame` callbacks are captured through a stubbed `window.requestAnimationFrame` and flushed inside `act()`, never left to the real timer. Params typed as React `Dispatch<SetStateAction<T>>` need a stateful setter mock that applies functional updaters - a bare `vi.fn()` records the call but never computes the next value, so toggle and derive logic cannot be exercised.

**Fake timers quantize performance.now on fractional intervals**

Under `vi.useFakeTimers()`, `performance.now()` does not advance in lockstep with fractional `setInterval` delays - a callback scheduled at 16.67 ms can observe `now` a fraction early, so boundary assertions on `1000 / 60`-style intervals are flaky. Use integer intervals in timer tests - a non-20 ms integer still proves an offset derives from the configured interval.

**Reinstall Playwright browsers after regenerating the dependency tree**

`rm -rf node_modules` or a lockfile regeneration can bump `@playwright/test` within its declared range, and the new version requires fresh browser binaries - `npm run test:e2e` then fails with `Executable doesn't exist`, not a code error. Run `npx playwright install` (or the project browsers) after any tree regeneration before judging e2e results.

**Scratch vitest probes must live under `test/`**

The vitest include glob is `test/**/*.{test,spec}.{ts,tsx}`, so a throwaway probe placed in `work/` is silently skipped. Put probe files under `test/` temporarily and delete them in the same session. `tsc -b` compiles untracked files too, so a probe with type errors blocks every build and typecheck until removed - a probe must typecheck cleanly or be deleted before its owner reports done.

**Fakes consumed through dependency arrays must be referentially stable**

A fake object built fresh on every render - `fakeAudioContext()` returned inline, for example - re-runs the effect that depends on it. The hook tears down and recreates its worker or node, and messages dispatched in the test land on a dead instance. Hoist the fake to module scope or a `useRef` so the effect binds once and the test's port stays live.

**DOM-interface fakes keep their mock-bearing shapes**

A fake implementing a DOM interface - `MIDIInput`, `MIDIOutput`, `MIDIAccess` - stays a plain object so its `vi.fn()` members keep their `Mock` type for `mock.calls` and `toHaveBeenCalled` assertions. Cast to the DOM interface only where the code under test demands it, such as a hook parameter or a typed ref - casting the fake itself to `as unknown as MIDIInput` makes `.mock` unreachable and costs a typecheck round trip.

**jsdom lacks matchMedia and scrollIntoView**

Panels with scroll or media-query effects - `PlaylistPanel` reads `window.matchMedia` in a scroll-into-view effect - crash a jsdom mount with `TypeError: window.matchMedia is not a function`. Stub `window.matchMedia` inside the test file's setup and return `matches: true` - the effect takes its early-return path and never reaches `scrollIntoView`, which jsdom does not implement either.

**jsdom lacks navigator.clipboard**

Any suite exercising a code path that calls `navigator.clipboard` installs the surface first - `Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true })` in `beforeEach`, then spies or asserts on `writeText` per test (the pattern lives in `test/modals/midi/MidiModal.test.tsx`).

**Suite helpers live inside their describe scope**

Props factories such as `createPanelProps` are declared inside the `describe` that owns them - a `describe`/`it` block appended at file end sits outside that scope and fails typecheck with `Cannot find name`. Nest new blocks inside the owning describe, or hoist the factory to file scope when several blocks share it.

**Computed-style probes must disable transitions**

Section backgrounds animate over `transition: background-color 0.6s ease`, so a `getComputedStyle` read taken immediately after a hover or class change reports the animating value, not the target. Inject `* { transition: none !important; }` through `page.addStyleTag` in Playwright probes before reading state colors - or the probe asserts a mid-flight frame and reports false failures.

**color-mix resolves to modern color notation in computed style**

Chrome serializes `color-mix()` results as `color(srgb r g b)` or `oklab(...)`, not `rgb(r, g, b)` - a parser that only matches the rgb form returns no value and silently mis-asserts. Probe parsers must handle all three serializations when comparing theme colors.

**Full-suite runs can starve the Settings dialog await**

`test/components/shell/App.test.tsx` mounts the whole `App` shell and awaits the lazy-loaded Settings dialog - under full-suite worker contention the chunk load and modal mount can exceed the default 5 s test timeout, while the file passes alone and per-directory. Reproduce a suite-only timeout in isolation before treating it as a regression.

**Concurrent heavy work flakes the e2e suite**

Downloads, archive extractions, or parallel builds running alongside `npm run test:e2e` starve lazy-chunk loads past the specs' 5 s modal-visibility timeouts and playback-position assertions - a run that fails seven chromium specs under load passes the same specs on a quiet machine minutes later. Keep the machine quiet during e2e runs and re-run before classifying modal or playback failures as regressions.
