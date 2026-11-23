# Blend the Dark-Theme Scrollbar Thumb with the Blue Button Palette

**Type:** Enhancement

## Summary

| Field         | Value                                                                              |
| ------------- | ---------------------------------------------------------------------------------- |
| Intent        | Dark-theme scrollbar thumb blends with the blue section palette / button face      |
| Key decisions | Global scrollbar rules consume the existing theme tokens; dark thumb = button face |
| Open risks    | none                                                                               |

## Description

The global `::-webkit-scrollbar-thumb` rule paints `var(--border-color)` - grayish `#44475a` in the dark theme, which reads as the odd purple-gray bar against the blue section backgrounds. A `--scrollbar-track-bg` / `--scrollbar-thumb-bg` token pair already exists in every theme block but is only consumed by `.midi-monitor-body`.

The global scrollbar rules are switched to the theme tokens and a new `--scrollbar-thumb-hover-bg` token is added for the hover state. In the dark theme the thumb becomes `var(--button-bg)` - the button face color `#2b3043` - sitting on the existing translucent-black track so it stays visible, and the hover becomes `var(--button-hover)` `#343a52`. Light and contrast themes keep their current contrast-based colors and gain matching hover tokens.

The `::-webkit-scrollbar` pseudo-elements only cover WebKit/Blink engines, so two standard-track declarations complete the theming on every engine: a Gecko-scoped `scrollbar-color` / `scrollbar-width: auto` pair bound to the same tokens (Firefox and any UA that ignores the vendor pseudo-elements) and `color-scheme` per theme - `dark` on `.app`, `light` under `.light`, `dark` under `.contrast` - so engine-rendered scrollbar chrome follows the variant instead of falling back to a light UA default. The standard properties stay inside `@supports (-moz-appearance: none)` because in Chromium a non-auto `scrollbar-color` disables the `::-webkit-scrollbar` rules and falls back to a classic OS bar with stepper buttons.

Scrollbar width is unified at 12px, just under the playlist chevron button width: the global `::-webkit-scrollbar` width is 12px (up from 8px), the narrower 8px/10px per-pane overrides are removed so every pane inherits the global width, and the Gecko channel uses `scrollbar-width: thin` as the closest standard equivalent. `::-webkit-scrollbar-button` is hidden so no stepper arrows appear and the thumb stays flush to the track ends.

## Use Cases

- Track panels, playlist, instrument list, and every scrollable pane show a blue-gray thumb that blends with the dark blue section palette.
- Hovering the thumb brightens one step to the button-hover face.

## Hints

- The `.midi-monitor-body` scrollbar already uses the same tokens and inherits the new colors for free.
- Keep the thumb one shade lighter than the track in the dark theme - `var(--button-bg)` on `rgba(0,0,0,0.25)` over the dark background stays legible.

## Out of Scope

- Light- and contrast-theme palette changes beyond adding the hover token.
- Scrollbar border radius or geometry (the standard `scrollbar-width: thin` merely matches the 8px WebKit width on engines without the pseudo-elements).
