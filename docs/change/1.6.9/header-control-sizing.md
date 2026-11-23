# Align header control sizing

**Type:** Modification

## Summary

| Field         | Value                                                                                                                                               |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Intent        | Give the header's octave buttons the command-button height and font, square their proportions, and size the theme and settings buttons to match.    |
| Key decisions | Octave, theme-toggle, and settings buttons share one fixed square size matching the rendered `.command-button` height; glyphs keep their own sizes. |
| Open risks    | Emoji icons in the theme/settings buttons sit in a smaller box - legibility verified by measurement, not assumption.                                |

## Description

The header right cluster holds three differently-shaped controls: 1-8 octave digit buttons (nearly square but not exactly), and emoji-based theme, download, and settings toggles. This change unifies them into square buttons of identical size whose height equals the command panel's `.command-button` rendered height. The octave digits adopt the command-button font (monospace, `--fs-md`, weight 500). The emoji glyphs move up 1px inside their squares so they sit at the optical center; scrollbar styling is unchanged. The header-right cluster pins to the third grid column flush right, and the volume slider moves into the left cluster directly after the program title.

## Use Cases

- When the user looks at the header, the octave row, theme toggle, download toggle, and settings button form a row of identical squares.
- When the text-scale setting changes, the square proportions hold because the whole app scales through `--app-zoom`.

## Hints

- `.command-button` renders about 21px tall (3.5px vertical padding, `--fs-md` 10px at line-height 1.2, 1px borders); `aspect-ratio: 1` derives matching width once height is set.
- `.theme-toggle` also carries the download button - it follows the same sizing automatically.

## Out of Scope

- Changes to button colors, active states, or behavior.
- Any layout change outside `.header-right`.
