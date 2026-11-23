# Specification Audit - Octave Digit Shortcuts

## Document Information

|            |                                                            |
| ---------- | ---------------------------------------------------------- |
| Change     | `docs/change/1.6.9/octave-digit-shortcuts.md`              |
| Plan       | `docs/plan/1.6.9/octave-digit-shortcuts-implementation.md` |
| Audit Date | 2026-11-22                                                 |

## Completeness

| Requirement                                  | Covering plan step                                     |
| -------------------------------------------- | ------------------------------------------------------ |
| SHIFT+1 through SHIFT+7 select octaves 1-7   | Bind the chords, Register the octave handlers          |
| SHIFT+0 selects octave 0                     | Bind the chords, Register the octave handlers          |
| Fires while a track section is active        | Read the physical digit and gate on the section        |
| Fires while the piano is active              | Read the physical digit and gate on the section        |
| Inert in every other section                 | Read the physical digit and gate on the section        |
| Editable inputs unaffected                   | Existing `isEditable` early return - verified, no step |
| Selection runs the common octave-change path | Register the octave handlers (`handleOctaveChange`)    |

No uncovered requirements and no orphan steps.

## Ambiguity

- "when editing a track" - resolved to the active-section gate `isTrackNavigationSection(activeSection)`, the same surface the Enter bindings use.
- Numpad digits - resolved out of scope; Shift+Numpad carries selection semantics on some platforms and only the top-row `Digit` codes bind.

## Implementability

- `KEYBOARD_SHORTCUTS` in `src/constants/navigation.ts` holds no `SHIFT+digit` keys today - the eight entries are pure additions.
- `matchKeyboardShortcut`'s `if (shift)` branch returns `null` after the four named chords at `src/utils/keyboard/keyboardShortcutUtils.ts` lines 106-121 - the digit switch lands before that return.
- `useKeyboardNavigation.ts` computes `key` at lines 110-114 from `event.code` under `event.altKey` only - the condition extends without touching the editable, tab, and space guards.
- `executeShortcut` resolves `action` then checks `globalCallbacksRef` at lines 64-72 - the gate inserts between them.
- `useKeyboardShortcuts.ts` registers every global inside one effect - the octave registrations append to it and `handleOctaveChange` joins the args interface.
- `App.tsx` calls `useKeyboardShortcuts` around line 653 with `handleOctaveChange` already in scope from `useInstrumentOctaves` at line 217.
- Shift+digit is inert in both target sections: `TrackPanel` sees the shifted symbol character, which maps to no note or nibble, and `PianoKeyboard` handles only note keys, arrows, Enter chords, and space.

## Fidelity

- Enumeration fidelity: eight chords, eight actions, eight handler registrations - the digit equals the octave by construction through the array index.
- Vocabulary freeze: the action names `octave0`..`octave7` and the chords `SHIFT+0`..`SHIFT+7` appear once each in the record and the plan.
- Boundary decisions: the gate mirrors the Enter-binding rule (`piano` or a track section); `preventDefault` matches the other digit chords.
- No deviations to resolve.

## Findings Returned to Planning

| Finding | Section | Required Closure |
| ------- | ------- | ---------------- |
| none    |         |                  |
