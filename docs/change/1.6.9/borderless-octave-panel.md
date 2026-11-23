# Make the Header Octave Panel a Borderless Button Row

**Type:** Feature

## Summary

| Field         | Value                                                                                        |
| ------------- | -------------------------------------------------------------------------------------------- |
| Intent        | Simplify the header octave selector into a borderless row of buttons with selection feedback |
| Key decisions | `octave` leaves the section navigation order; glow is driven by the current-octave value     |
| Open risks    | none                                                                                         |

## Description

The header octave selector is restyled from a panel into a plain row of buttons.

**Panel**

The container loses all panel chrome: no background, no border, no shadow, and no hover or active-section frame. It keeps the `octave-selection` class and its place in the header - the class is the focus-restore landmark scope, the e2e bounding-box probe, and the `closest()` anchor for the space-key guard. The row contains buttons only.

**Buttons**

The octave buttons take the styling of the other header buttons - the flat face, single-pixel border, and theme font size used by `.theme-toggle`. Hovering a button changes its color the same way the theme and settings buttons do. The button for the current octave keeps a distinct current-state styling.

**Selection feedback**

Selecting an octave makes the selected button glow briefly and fade through a transition. The feedback fires on every selection path - a header-button click, the piano section's ARROW UP / ARROW DOWN octave shortcut, and every other path that changes the current octave such as instrument-octave restore or persisted-state restore. No MIDI command currently sets the tracker octave - MIDI input handles note on/off and control-change monitoring - so the glow is driven by the octave value itself and covers any future source uniformly. Reselecting the already-current octave flashes as well.

**Navigation**

`octave` leaves the section navigation order and can no longer be the active section. TAB and SHIFT+TAB skip it. The buttons stay ordinary DOM buttons - clickable and focusable - without section state. Keyboard octave selection remains available through the piano section's arrow keys, and the space-key guard still treats the octave row as a preview surface so a space press on a focused button does not clear the cursor position.

## Use Cases

- Clicking octave 5 marks it current and flashes it.
- ARROW UP in the piano section raises the octave and the matching header button flashes.
- TAB moves between sections without landing on the octave row; the octave row never shows the active-section highlight.
- A stored editor cursor that names the `octave` section falls back to the track section on restore - `parseEditorCursor` already drops unknown section names.

## Hints

- The piano keyboard's ARROW UP / ARROW DOWN already changes the octave, so no new keyboard binding is needed.
- A second `.octave-button` rule block exists under `.octave-selector` / `.octave-header` / `.octave-buttons` in `App.css` with no markup behind it - dead surface that can retire while the header button styling is scoped under `.octave-selection`.
- With the octave section gone, the octave panel's note-preview handlers and the preview-envelope plumbing inside `HeaderPanel` become unreachable - the removal trims the props that feed only that path.

## Out of Scope

- Adding a MIDI binding that sets the tracker octave.
- Changing the piano section's arrow-key octave shortcut or the per-instrument octave persistence.
