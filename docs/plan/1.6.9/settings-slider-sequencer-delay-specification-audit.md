# Specification Audit - Settings Slider Sequencer Delay

## Document Information

|            |                                                                     |
| ---------- | ------------------------------------------------------------------- |
| Change     | `docs/change/1.6.9/settings-slider-sequencer-delay.md`              |
| Plan       | `docs/plan/1.6.9/settings-slider-sequencer-delay-implementation.md` |
| Audit Date | 2026-11-22                                                          |

## Completeness

| Requirement                                           | Covering plan step                                  |
| ----------------------------------------------------- | --------------------------------------------------- |
| No synchronous `UI_STATE` write per slider event      | Throttle the draft's session write                  |
| Trailing write still lands (draft restores on reload) | Throttle the draft's session write                  |
| Pending write can never overwrite the close snapshot  | Effect cleanup on `isOpen` → false                  |
| Live volume preview keeps tracking the drag           | Preview bridge untouched - verified, no step needed |
| Reduced per-call cost for other patch callers         | Collapse the patch double-load                      |

No uncovered requirements and no orphan steps.

## Ambiguity

- "delays in sequencer" - resolved to main-thread starvation of the worklet `tick` `onmessage` handler by synchronous storage I/O; the audio apply path (`setTargetAtTime` on the master gain) is identical on both sliders.
- Throttle granularity - resolved to the draft field only; category, confirming-reset, focus, and pane-scroll are low-frequency and keep immediate writes.

## Implementability

- `useSettingsDialog.ts` lines 66-69 hold `setSettingsDraft` with the inline `patchSettingsView({ draft })` - verified.
- `useSettingsDialog.ts` already imports `useEffect` and `patchSettingsView` - the new effect needs no new imports.
- `uiState.ts` lines 115-127 hold the patch/update chain described - verified: `patchSettingsView` loads, delegates to `updateSettingsView`, which loads again before `saveUiState`.
- The close ordering is safe: `useSettingsSession.closeSettingsSession` writes `updateSettingsView` synchronously inside `handleCommitSettings`/`handleCancelSettings` before `setIsSettingsOpen(false)`; the pending timer's cleanup runs on the `isOpen` flip - a commit-then-close sequence in one synchronous handler cannot interleave a timer fire - verified.
- Existing tests seed the session via `writeSessionSnapshot` and assert `view.draft` only after `handleCommitSettings`/`handleCancelSettings`, which write synchronously - no test asserts an immediate draft write - verified.
- `patchSettingsView` early-returns when `settingsView` is null; the open-seed effect in `useSettingsDialog` creates the session before any throttled write can fire - verified.

## Fidelity

- Enumeration fidelity: one constant, `SETTINGS_DRAFT_WRITE_MS = 300`, matching `useUiStatePersistence`'s trailing window.
- Vocabulary freeze: `patchSettingsView`, `updateSettingsView`, `saveUiState`, `settingsView` appear once each in record and plan.
- Boundary decisions: the header slider path is untouched; the preview bridge's second render stays as ordinary render work.
- No deviations to resolve.

## Findings Returned to Planning

| Finding | Section | Required Closure |
| ------- | ------- | ---------------- |
| none    |         |                  |
