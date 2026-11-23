# Implementation Plan: Current-Row Left Frame

## 1. Problem

`.track-line.current` pairs `border: 1px` with `margin-left: -1px` so content never shifts between states. The pair places the left border at x in [-1, 0] relative to the row's normal left edge, one pixel outside the padding box of `.track-content` (`overflow-y: hidden` computes `overflow-x` to `auto`, clipping it). On an active panel the current row shows top, right, and bottom frame edges but no left edge.

## 2. Alternatives Considered

| Approach                                                                    | Verdict                                                                                                          |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `overflow-y: clip` on `.track-content`                                      | Rejected - `clip` forbids all scrolling; `useScrollSync` drives `scrollTop` on this element for track navigation |
| `position: relative` + absolutely positioned `::before` at the padding edge | Rejected - adds a new containing-block/stacking context to every current line for one 1px edge                   |
| Remove `margin-left: -1px` and compensate content                           | Rejected - reintroduces the geometry shift the margin exists to prevent                                          |
| Padding compensation on `.track-content`                                    | Rejected - widens the element and changes every row's layout relationship for a cosmetic edge                    |
| `box-shadow: inset` drawing the missing edge inside the clip area           | Chosen - one declaration, no layout or stacking-context side effects                                             |

## 3. Change

`src/App.css` - `.track-panel.active .track-line.current` gains:

```css
box-shadow: inset 2px 0 0 var(--track-active-border);
```

The 2px inset band covers x in [-1, 1]; ancestor clipping removes the outer half, leaving a visible 1px line at x = 0 that meets the top and bottom frame edges at the normal row edge. Scoped to `.track-panel.active` so the unfocused current row keeps its transparent frame.

## 4. Verification

- Headed Chromium: `box-shadow` computes to `rgb(134,120,185) 2px 0px 0px 0px inset` (= `--track-active-border`); screenshot shows the left frame edge present and corners meeting.
- `npm run build`, lint, format, `npm test`.

## 5. Refinements

- `border-color` is `--track-active-border` in every current state including `.selected`, so the single shadow color covers all states without extra rules.
