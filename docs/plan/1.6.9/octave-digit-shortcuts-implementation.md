# Add SHIFT+Digit Base-Octave Shortcuts Implementation Plan

## Summary

| Field         | Value                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------- |
| Intent        | SHIFT+0 through SHIFT+7 select the base octave while a track section or the piano is active |
| Key decisions | Physical-code digit read; octave actions gate on the active section inside executeShortcut  |
| Open risks    | none                                                                                        |

## Change Request Reference

This implementation plan is based on the change request at `docs/change/1.6.9/octave-digit-shortcuts.md`.

## Best Practices

Follow TypeScript and React engineering standards from `docs/standard/typescript-react-development.md`:

- No abbreviations in identifiers (use full words)
- Exhaustive dependency arrays on the registration effect
- Explicit switch cases over computed strings, matching the alt-digit branch style

## Audio-Critical Requirements

- Does this change affect React render timing? No - the chords route into `handleOctaveChange`, the same UI-path setter the header clicks already use.
- Does this modify `useCallback` or `useMemo` dependencies? `executeShortcut` and `handleKeyDown` gain logic but keep their dependency arrays; the registration effect gains `handleOctaveChange` in its deps.
- Does this change state management patterns in audio paths? No - octave state lives in the ui store and the per-instrument map, both outside the sequencer.
- Does this modify the YM2149 emulator or SoundDriver? No.
- Must audio playback be manually tested after the change? No - the audio path is untouched.

## Documentation Updates

- `PROJECT.md` - the F-10 Keyboard Input bullet list gains the base-octave entry.
- `SPECIFICATION.md` - the editing-shortcut list gains the SHIFT+0..SHIFT+7 binding with its section gate.
- `public/MANUAL.md` - the Keyboard Navigation list gains the same binding.
- `ARCHITECTURE.md`, `FORMAT.md` - no changes required.

## Type and State Updates

**Type definitions**

`GlobalShortcutName` gains eight literal members `octave0` through `octave7`. `KeyboardShortcut` gains `SHIFT+0` through `SHIFT+7` through the `KEYBOARD_SHORTCUTS` keys - no hand-written union edits.

Files to modify: `src/constants/navigation.ts`, `src/hooks/keyboard/useKeyboardShortcuts.ts`.

**State store modifications**

None. `handleOctaveChange` already owns `useUiStore.currentOctave`, the per-instrument map, and `updateInstrument`.

## Step by Step Implementation

**Bind the chords**

Add an Octave block to `KEYBOARD_SHORTCUTS`: `SHIFT+0` maps to `octave0` through `SHIFT+7` to `octave7` - the digit names the octave.

File to modify: `src/constants/navigation.ts`.

```typescript
// Octave
'SHIFT+0': 'octave0',
'SHIFT+1': 'octave1',
'SHIFT+2': 'octave2',
'SHIFT+3': 'octave3',
'SHIFT+4': 'octave4',
'SHIFT+5': 'octave5',
'SHIFT+6': 'octave6',
'SHIFT+7': 'octave7',
```

**Match shift digits**

Inside the `if (shift)` branch of `matchKeyboardShortcut`, add a switch on `keyUpper` returning `SHIFT+0`..`SHIFT+7` with `preventDefault: true` for the digits 0 through 7; `8` and `9` fall through to the branch's `null`.

File to modify: `src/utils/keyboard/keyboardShortcutUtils.ts`.

```typescript
if (shift) {
  // ...existing TAB, SPACE, PAGEUP, PAGEDOWN returns
  switch (keyUpper) {
    case '0':
      return { shortcut: 'SHIFT+0', preventDefault: true };
    // ...same shape through '7'
  }
  return null;
}
```

**Read the physical digit and gate on the section**

In `handleKeyDown`, extend the physical-code read: `key` becomes `code.slice(-1)` when `event.altKey` and the code starts with `DIGIT`/`NUMPAD` (unchanged), or when `event.shiftKey` and the code starts with `DIGIT` (new - top row only, so Shift+Numpad keeps its platform selection semantics). Update the comment to cover Shift.

In `executeShortcut`, gate actions whose name starts with `octave`: return early unless `activeSection === 'piano'` or `isTrackNavigationSection(activeSection)`, placed after the action lookup and before the global-callback dispatch.

File to modify: `src/hooks/keyboard/useKeyboardNavigation.ts`.

```typescript
const key =
  (event.altKey && (code.startsWith('DIGIT') || code.startsWith('NUMPAD'))) ||
  (event.shiftKey && code.startsWith('DIGIT'))
    ? code.slice(-1)
    : event.key.toUpperCase();
```

```typescript
if (
  action.startsWith('octave') &&
  activeSection !== 'piano' &&
  !isTrackNavigationSection(activeSection)
) {
  return;
}
```

**Register the octave handlers**

Add the eight names to `GlobalShortcutName`, add `handleOctaveChange: (octave: number) => void` to `UseKeyboardShortcutsArgs`, and register a per-octave closure in the same effect.

File to modify: `src/hooks/keyboard/useKeyboardShortcuts.ts`.

```typescript
const OCTAVE_SHORTCUTS = [
  'octave0',
  'octave1',
  'octave2',
  'octave3',
  'octave4',
  'octave5',
  'octave6',
  'octave7',
] as const satisfies readonly GlobalShortcutName[];
// in the effect:
OCTAVE_SHORTCUTS.forEach((name, octave) => {
  setGlobalShortcut(name, () => handleOctaveChange(octave));
});
```

**Pass the handler**

Add `handleOctaveChange` to the `useKeyboardShortcuts` call in `App.tsx` - it is already in scope from `useInstrumentOctaves`.

File to modify: `src/App.tsx`.

## Implementation Order

1. Update documentation
2. Update type definitions (`KEYBOARD_SHORTCUTS`, `GlobalShortcutName`)
3. Implement the matcher and the dispatch gate
4. Register and wire the handlers
5. Add or update tests
6. Run verification loop

## Testing Strategy

**Unit tests**

`test/utils/keyboard/keyboardShortcutUtils.test.ts` - all eight digits map to their `SHIFT+<n>` chord with `preventDefault`; `8` and `9` return null; ctrl+shift+digit returns null.

`test/hooks/keyboard/useKeyboardNavigation.test.tsx` - with `activeSection` on a track, a Shift keydown carrying `key: '#'` and `code: 'Digit3'` calls the registered `octave3` handler (physical-code proof); the same chord on `commands` fires nothing, and on `piano` it fires; `Shift`+`Digit9` stays inert.

## Verification

Run the verification loop in this order. The implementation is complete only when all steps pass with zero errors and zero warnings.

- Run `npm run typecheck`
- Run `npm run lint`
- Run `npm run format`
- Run `npm run build`
- Run `npm test`
- Run the Playwright smoke suite `npm run test:e2e` as the runnable-artifact slice
- Manually verify SHIFT+5 on a track section and on the piano updates the header button (with flash), SHIFT+3 on `commands` does nothing, and SHIFT+ARROW row selection still works

Selected verification options: completeness check, test-suite run, and code review - the reviewer is the project owner under independent verification.

## Refinements

- The digit switch gained an `if (alt) return null` guard ahead of it inside the `if (shift)` branch: the other Shift chords keep their existing alt-tolerant behavior, but an octave chord requires Shift alone - Alt+Shift+digit and Ctrl+Shift+digit stay inert, matching the record's "no extra modifiers" rule.
- The physical-code read binds only the top-row `Digit` codes for Shift - `Numpad` stays an Alt-only source, keeping Shift+Numpad free for platform selection semantics.
