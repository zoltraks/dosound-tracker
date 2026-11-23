# Fix Sequencer Delay from the Settings Volume Slider Implementation Plan

## Summary

| Field         | Value                                                                                                 |
| ------------- | ----------------------------------------------------------------------------------------------------- |
| Intent        | Take synchronous `UI_STATE` storage I/O off the settings draft's per-event path                       |
| Key decisions | Trailing 300 ms draft write owned by an effect in `useSettingsDialog`; pending write cancels on close |
| Open risks    | none                                                                                                  |

## Change Request Reference

This implementation plan is based on the change request at `docs/change/1.6.9/settings-slider-sequencer-delay.md`.

## Best Practices

Follow TypeScript and React engineering standards from `docs/standard/typescript-react-development.md`:

- No abbreviations in identifiers (use full words)
- Exhaustive dependency arrays on effects
- Clear timers on unmount and on the close transition per the standard's Browser Resources rules
- Follow the codebase's established trailing-throttle precedent (`useUiStatePersistence`, 300 ms)

## Audio-Critical Requirements

- Does this change affect React render timing? No - the draft state update and the preview bridge keep their shapes; only the storage write moves off the event path.
- Does this modify `useCallback` or `useMemo` dependencies? `setSettingsDraft` loses the `patchSettingsView` call; a new effect owns it on `[isOpen, settingsDraft]`.
- Does this change state management patterns in audio paths? No - `settingsSoundPreview`, `effectiveVolume`, and the master-gain ramp are untouched.
- Does this modify the YM2149 emulator or SoundDriver? No.
- Must audio playback be manually tested after the change? Yes - drag the settings volume slider during playback; ticks must stay steady and the preview must still track the drag.

## Documentation Updates

- `SPECIFICATION.md` - the settings-session description records the trailing-throttled draft write.
- `useSettingsDialog`'s doc comment - the per-mutation snapshot sentence updated to the throttled draft write.
- `PROJECT.md`, `ARCHITECTURE.md`, `FORMAT.md`, `public/MANUAL.md` - no changes required.

## Type and State Updates

**Type definitions**

None. `SettingsSession` and `SettingsValues` keep their shapes.

**State store modifications**

None. The pending draft write lives in a local timer inside `useSettingsDialog`.

## Step by Step Implementation

**Collapse the patch double-load**

`patchSettingsView` currently calls `loadUiState()` and then `updateSettingsView`, which loads the blob a second time. Rewrite it to do the merge directly: one `loadUiState()`, merge `partial` into `state.settingsView`, one `saveUiState()`. The early return when no session exists stays.

File to modify: `src/utils/storage/uiState.ts`.

```typescript
export const patchSettingsView = (partial: Partial<SettingsSession>): void => {
  const state = loadUiState();
  const current = state.settingsView;
  if (!current) {
    return;
  }
  saveUiState({ ...state, settingsView: { ...current, ...partial } });
};
```

**Throttle the draft's session write**

`setSettingsDraft` drops its synchronous `patchSettingsView({ draft })` call and becomes `setDraftState` only. A new `useEffect` keyed on `[isOpen, settingsDraft]` schedules a 300 ms `setTimeout` that calls `patchSettingsView({ draft: settingsDraft })`; the effect cleanup clears the timer. When `isOpen` flips false the cleanup drops any pending write - `closeSettingsSession` already wrote the authoritative session synchronously, so a trailing write must never land after it (the cancel path stores the committed draft, not the edited one). The category, confirming-reset, focus, and pane-scroll patches keep their immediate writes.

File to modify: `src/hooks/modal/useSettingsDialog.ts`.

```typescript
const SETTINGS_DRAFT_WRITE_MS = 300;

useEffect(() => {
  if (!isOpen) {
    return;
  }
  const timer = setTimeout(() => {
    patchSettingsView({ draft: settingsDraft });
  }, SETTINGS_DRAFT_WRITE_MS);
  return () => clearTimeout(timer);
}, [isOpen, settingsDraft]);
```

Update the hook's doc comment: the draft mutation now writes through the trailing throttle while the other session fields still patch immediately.

## Implementation Order

1. Update documentation
2. Collapse `patchSettingsView`
3. Throttle the draft write
4. Add or update tests
5. Run verification loop

## Testing Strategy

**Unit tests**

`test/hooks/modal/useSettingsSession.test.tsx` - under `vi.useFakeTimers()`: two rapid `setSettingsDraft` calls produce a single `UI_STATE` write holding the latest draft after `vi.advanceTimersByTime(300)`; the snapshot stays unwritten before the timer. On `isSettingsOpen` flipping false a pending write is dropped, so the cancel path keeps the committed draft in storage.

`test/utils/storage/uiState.test.ts` - existing `patchSettingsView` merge and missing-session cases re-run against the collapsed implementation; add an assertion that a single patch performs exactly one blob write if a spy seam exists, otherwise rely on the unchanged observable behavior.

## Verification

Run the verification loop in this order. The implementation is complete only when all steps pass with zero errors and zero warnings.

- Run `npm run typecheck`
- Run `npm run lint`
- Run `npm run format`
- Run `npm run build`
- Run `npm test`
- Run the Playwright smoke suite `npm run test:e2e` as the runnable-artifact slice
- Re-run the drag probe to confirm the settings slider no longer sits on the synchronous storage path during playback
- Manually verify: during playback, dragging the settings volume slider keeps the sequencer steady and the volume audibly tracks; commit persists the draft values, cancel restores committed values

Selected verification options: completeness check, test-suite run, and code review - the reviewer is the project owner under independent verification.

## Refinements

- `patchSettingsView` was collapsed to a single load+save inside `uiState.ts` (not a new API) - the draft throttle therefore costs one parse + one write per 300 ms window.
- Probe evidence: 60 synthetic input events on the settings slider produced exactly 1 `UI_STATE` write post-fix (was 60 synchronous read-modify-writes). Instrumentation also exposed a latent separate issue: six other `useLocalStorageState` keys (theme, text-scale, export-type, dump-mode, debug-mode, ignore-inst-type-warning) re-persist on every render because their `read`/`write` option lambdas are unstable - same defect class the owner already fixed for `volume` in `useSoundPreferences`. Left untouched (in-flight work).
