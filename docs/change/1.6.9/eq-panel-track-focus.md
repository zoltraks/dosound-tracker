# Keep EQ Mute Toggles From Stealing Track Focus

**Type:** Fix

## Summary

| Field         | Value                                                       |
| ------------- | ----------------------------------------------------------- |
| Intent        | Keep EQ mute toggles from interrupting pattern editing      |
| Key decisions | Treat the EQ bar press as a non-focus-taking editing action |
| Open risks    | `none`                                                      |

The summary block precedes the detailed sections and is refreshed when the
record's decisions or risks change.

## Description

Clicking a channel bar in the EQ panel toggles that channel's mute state.
When a track section is active for editing, that action must not move DOM
focus away from the track panel.

The active track section already remains selected after the click.
The defect is the DOM focus loss: the track panel is visually active, but
keyboard note entry no longer reaches it because the browser moves focus to
the document body.

The mute toggle must remain a mouse action outside the section-navigation
order.
It must not activate the EQ panel as a navigation section and must not
change the selected track, cursor row, cursor column, instrument, or
playback state.

## Use Cases

- When a track is active for editing and the user clicks an EQ channel bar,
  the mute state toggles and the track panel keeps DOM focus.
- When the user presses a note key immediately after clicking the EQ bar,
  the note enters at the active track cursor exactly as it did before the
  click.
- When a non-track section is active, clicking an EQ channel bar still only
  toggles the mute state and never activates a track section.

## Hints

The instrument list already records the same editing-continuity rule for
instrument selection while a track is active.

## Out of Scope

- Keyboard operation of EQ channel mute toggles.
- Changes to mute persistence, channel routing, metering, or playback.
- Changes to the section-navigation order.
