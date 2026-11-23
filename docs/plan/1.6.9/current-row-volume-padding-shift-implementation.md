# Implementation Plan - Current Row Volume Padding Shift

## Summary

| Field         | Value                                                                                     |
| ------------- | ----------------------------------------------------------------------------------------- |
| Intent        | Remove the stale volume-cell padding compensation so the nibble stays aligned on all rows |
| Key decisions | Delete `.track-panel.active .track-line.current .volume-data`; base padding applies        |
| Open risks    | none                                                                                       |

This implementation plan is based on the change request at `docs/change/1.6.9/current-row-volume-padding-shift.md`.

## Analysis

`.track-line.current` always carries `border: 1px solid transparent` plus `margin-left: -1px`, so the border and margin cancel each other in every state - activation changes colors only. The 1.5.5 compensation assumed the margin was removed on activation (content shifted 1px right); that premise no longer holds, so moving the padding to the right side now shifts the glyph 1px left.

## Implementation

1. Delete the rule `.track-panel.active .track-line.current .volume-data { padding-left: 0; padding-right: 1px; }` from `src/App.css`.

No other edits: sibling cells carry no compensations, and the base `.volume-data` rule (`padding-left: 1px; padding-right: 0`) then applies uniformly.

## Testing Strategy

- `typecheck` / `lint` / `format` / `build` - CSS validity.
- Live probe in `vite preview` (headed Chromium): activate a track section and compare `getComputedStyle(...).paddingLeft/Right` and the cell rect on the current row versus a non-current row - both must be `1px`/`0` at the same x.

## Verification

- `npm run typecheck`, `npm run lint`, `npm run format`, `npm run build`
- `npm test` (regression net)
- Live-DOM probe of the focused row's volume cell against an unfocused row's

## Refinements

- Probe confirmed: current row computes `padding-left: 1px; padding-right: 0`, identical to other rows at the same x position.
