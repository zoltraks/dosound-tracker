# Fix Sequencer Delay from the Settings Volume Slider

**Type:** Bug fix

## Summary

| Field         | Value                                                                                  |
| ------------- | -------------------------------------------------------------------------------------- |
| Intent        | Remove audible sequencer lag while dragging the settings volume slider during playback |
| Key decisions | Trailing-throttle the draft session write; cancel pending writes on close              |
| Open risks    | none                                                                                   |

## Description

While the settings modal is open, every `input` event from the volume slider runs `setSettingsDraft`, which calls `patchSettingsView({ draft })` synchronously inside the event handler. Each call performs a `localStorage.getItem` + `JSON.parse` of the whole `UI_STATE` blob, then a second `loadUiState()` inside `updateSettingsView`, then `JSON.stringify` + `localStorage.setItem`. At pointer-move rates this is a stream of synchronous storage I/O on the main thread - on the Electron runtime it is synchronous IPC - and it starves the sequencer worklet's `tick` `onmessage` handler. Engine note writes land late and playback audibly stumbles.

The header volume slider has no such stall: `setVolume` writes through `useLocalStorageState`'s deferred effect, a single small `VOLUME` write posted after render. `useUiStatePersistence` already records the rule this code violates - `UI_STATE` writes are trailing-throttled "because `sharedCurrentLine` moves at playback rate" - and `patchSettingsView` on the draft path is the unthrottled sibling.

## Root Cause

- `useSettingsDialog.setSettingsDraft` calls `patchSettingsView` synchronously per draft change: `src/hooks/modal/useSettingsDialog.ts`.
- `patchSettingsView` chains `loadUiState()` into `updateSettingsView`, which loads the blob again before `saveUiState`: `src/utils/storage/uiState.ts` - two parses and one write per event.
- `saveUiState` is a plain `localStorage.setItem` - synchronous I/O (synchronous IPC under Electron).
- The sequencer worklet delivers `tick` over `port.onmessage` on the main thread; long handler work delays engine register writes.

## Expected Behavior

Dragging the settings volume slider during playback previews the volume live with no audible sequencer delay, exactly like the header slider. The session draft still persists to `UI_STATE`, now through a trailing-throttled write (300 ms, matching `useUiStatePersistence`), so a reload mid-editing still restores the draft. Committing or cancelling writes the authoritative session synchronously as today; a pending throttled write is dropped on close so it can never overwrite the just-written final draft (the cancel path persists the committed values, not the edited ones).

## Hints

- The throttle mirrors `useUiStatePersistence`'s 300 ms trailing write; a `useEffect` on `[isOpen, settingsDraft]` in `useSettingsDialog` owns it, and its cleanup drops the pending write when the modal closes - `closeSettingsSession` writes the final session on both commit and cancel.
- `patchSettingsView` can do the merge with one `loadUiState()` + one `saveUiState()` instead of delegating to `updateSettingsView`, which re-loads the blob - halves the parse cost for every caller.
- The double render per move (draft state, then the preview bridge state) stays - it is ordinary render work off the event path; the storage I/O was the regression.

## Out of Scope

- Restructuring the preview bridge between `useSettingsSession` and `useSoundPreferences`.
- Changes to the sequencer worklet, engine, or gain application - `setTargetAtTime` on the master gain is already the correct ramp.
