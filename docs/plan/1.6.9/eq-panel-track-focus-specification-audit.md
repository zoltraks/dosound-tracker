# Specification Audit - EQ Panel Track Focus

## Document Information

|            |                                                          |
| ---------- | -------------------------------------------------------- |
| Change     | `docs/change/1.6.9/eq-panel-track-focus.md`              |
| Plan       | `docs/plan/1.6.9/eq-panel-track-focus-implementation.md` |
| Audit Date | 2026-12-03                                               |

## Completeness

| Requirement                                                                | Covering plan step                                                       |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| EQ click toggles mute while the active track keeps DOM focus               | Prevent the browser focus transfer; cover the editing flow end to end    |
| A note key after the click enters at the active track cursor               | Cover the editing flow end to end                                        |
| A non-track section never activates a track through the EQ bar             | Prevent the browser focus transfer without adding section-state coupling |
| Mute persistence, routing, playback, cursor, and navigation stay unchanged | Implement only the mouse-down prevention; no type or state updates       |

No uncovered requirements and no orphan steps.

## Ambiguity

- "Editing mode" is resolved to the state where a track navigation section is active and its panel holds DOM focus. This is the state `TrackPanel` requires before its note-entry key handler can receive keyboard events.
- "Keep track focused" is resolved as DOM focus, not only the logical `activeSection`. The live probe verified that the logical section already stayed active while DOM focus moved to `BODY`.

## Implementability

- `src/components/song/EQPanel.tsx` exists and renders the mute-toggle element with `role="button"` and an `onClick` handler - verified.
- `EQPanel` receives no `setActiveSection` prop, so the implementation cannot activate or deactivate navigation sections unless new coupling is introduced. The plan adds no such coupling - verified.
- The same prevention pattern already exists in `src/components/song/InstrumentSection.tsx` and `src/components/shell/CommandPanel.tsx` - verified.
- `test/components/song/EQPanel.test.tsx` already renders the component and uses `fireEvent`, so the planned regression assertion is available without a new dependency - verified.
- Playwright exposes `toBeFocused` for locator assertions in the installed dependency types - verified.
- The live pre-fix probe verified the failure mode in Chromium: the mute toggled, focus moved from `.track-panel.track-a` to `BODY`, and a following note key did not enter. The same probe with mouse-down prevention injected kept focus on the track and note entry succeeded.

## Fidelity

- Enumeration fidelity: the plan covers three or six rendered EQ channels because the handler attaches inside the existing per-bar render loop.
- Vocabulary freeze: no interchange vocabulary, file schema, shortcut name, or persisted key changes.
- Cross-party parity: the browser event producer and the mute callback consumer keep the existing click contract; only the mouse-down default is suppressed.
- Constants completeness: no new constants, bounds, defaults, or navigation sections are introduced.
- Boundary decisions: keyboard operation of the EQ bars is explicitly out of scope; mouse operation remains the only planned input path.

## Findings Returned to Planning

| Finding | Section | Required Closure |
| ------- | ------- | ---------------- |
| none    |         |                  |
