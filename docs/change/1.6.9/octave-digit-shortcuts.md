# Add SHIFT+Digit Base-Octave Shortcuts

**Type:** Feature

## Summary

| Field         | Value                                                                                 |
| ------------- | ------------------------------------------------------------------------------------- |
| Intent        | Direct octave selection from the keyboard while editing a track or playing the piano  |
| Key decisions | Section-gated octave actions in the global shortcut dispatch; top-row digit keys only |
| Open risks    | none                                                                                  |

## Description

SHIFT+0 through SHIFT+7 set the base octave while a track section or the piano section is active. The digit names the octave: SHIFT+0 selects octave 0, SHIFT+7 selects octave 7. The binding list is `SHIFT+1` … `SHIFT+7` plus `SHIFT+0` - the full `MIN_OCTAVE` to `MAX_OCTAVE` range.

**Scope**

The shortcut fires only when the active section is a track section (trackA through trackF) or `piano`. In every other section the chord is inert.

**Selection**

The binding resolves the physical key through `event.code` (`Digit0` … `Digit7`), the same path the ALT+digit bindings take - a layout that types a symbol for Shift+digit still selects the intended octave. Numpad digits do not bind: Shift+Numpad carries selection semantics on some platforms.

**Feedback**

The selected octave flows through the ordinary `handleOctaveChange` path, so the per-instrument octave and the persisted ui-store value update as usual and the header button flashes.

## Use Cases

- Editing track B, the user presses SHIFT+5 - the base octave becomes 5 and the header button for 5 flashes.
- With the piano active, SHIFT+0 selects octave 0.
- With the commands or playlist section active, SHIFT+3 does nothing.
- On a US layout, SHIFT+3 types `#' - the physical `Digit3` code still selects octave 3.
- Typing SHIFT+3 inside a text input (for example the song title) produces `#` and changes nothing - editable targets stay untouched.

## Hints

- `useInstrumentOctaves.handleOctaveChange` is the single entry point - clicks, piano arrows, and the new chords all converge on it.
- Octave actions join `KEYBOARD_SHORTCUTS` as `SHIFT+<digit>` entries and the `GlobalShortcutName` union, then gate inside `executeShortcut` where the active section is already known.
- Shift+digit is inert today in both target sections: `TrackPanel` sees a symbol character that maps to no note and no hex nibble, and `PianoKeyboard` handles only note keys, arrows, and Enter chords.

## Out of Scope

- Numpad digit bindings.
- Octave changes from sections outside track editing and the piano.
- A MIDI command that sets the tracker octave - none exists today.
