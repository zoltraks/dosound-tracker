# Remove the Stale Volume Padding Compensation on the Current Track Row

**Type:** Fix

## Summary

| Field         | Value                                                                                              |
| ------------- | -------------------------------------------------------------------------------------------------- |
| Intent        | Keep the volume nibble at the same horizontal position on the edited row as on every other row     |
| Key decisions | Delete the 1.5.5-era padding swap; row geometry is now color-only so no cell needs compensation    |
| Open risks    | none                                                                                               |

## Description

When a row is edited in a track panel (`.track-panel.active .track-line.current`), the volume glyph renders one pixel left of its position on all other rows.

The cause is a stale compensation rule. In 1.5.5 the current row gained a 1px border while its negative left margin was removed only when the panel was active, so all row content shifted 1px right and `.volume-data` moved its 1px of padding from the left side to the right to keep the centered glyph anchored (`docs/archive/change/1.5.5/fix-focused-volume-shift.md`). Since then `.track-line.current` carries `margin-left: -1px` unconditionally - the border and margin cancel each other in every state, so row content no longer shifts - but the padding swap survived and now shifts the glyph 1px left on the focused row.

The compensation rule `.track-panel.active .track-line.current .volume-data` is removed. The base `.volume-data` rule (`padding-left: 1px; padding-right: 0`) then applies uniformly on every row.

## Use Cases

- Editing a note, volume, or effect cell on the current row keeps the volume nibble aligned with the same column on all other rows.

## Hints

- `.track-line.current` already pairs its 1px border with `margin-left: -1px`; cell-level geometry must not compensate further.
- Sibling cells (`note-text`, instrument, effect) carry no such rule and stay aligned; volume was the only remaining compensated cell.

## Out of Scope

- Any other current-row styling (border color, background) which is already color-only.
