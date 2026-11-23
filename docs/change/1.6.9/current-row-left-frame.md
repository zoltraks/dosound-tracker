# Restore the Left Edge of the Current-Row Frame

**Type:** Fix

## Summary

| Field         | Value                                                                           |
| ------------- | ------------------------------------------------------------------------------- |
| Intent        | The active current row shows its border on all four sides                       |
| Key decisions | Redraw the clipped left edge inside the content area with an inset `box-shadow` |
| Open risks    | none                                                                            |

## Description

`.track-line.current` pairs `border: 1px solid transparent` with `margin-left: -1px` so the border and margin cancel each other and row content never shifts. The pair pushes the border box one pixel left of the normal row edge, so the left border occupies x in [-1, 0] - outside the padding box of `.track-content`, which clips it (`overflow-y: hidden` makes `overflow-x` compute to `auto`). On an active panel the current row's top, right, and bottom borders render but the left edge is missing.

`.track-panel.active .track-line.current` gains `box-shadow: inset 2px 0 0 var(--track-active-border)`. The 2px inset band starts at the border-box left edge, covering x in [-1, 1]; the clipped half disappears and the visible half draws a clean 1px line at x = 0 - meeting the top and bottom frame corners at the normal row edge. The shadow is scoped to `.track-panel.active` so the inactive row still shows no frame, matching the transparent border.

`overflow-y: clip` was rejected: `useScrollSync` scrolls `.track-content` programmatically via `scrollTop`, and `clip` forbids scrolling entirely. A pseudo-element was rejected: it would need `position: relative` on the line and a new containing-block context for a single edge.

## Use Cases

- The focused track row displays a complete frame on all four sides; corners meet at the row edges.

## Hints

- `border-color` stays `--track-active-border` in every current state (including `.selected`), so the one shadow color covers all of them.

## Out of Scope

- Any change to the frame's other three sides, or to the color-only state transitions.
