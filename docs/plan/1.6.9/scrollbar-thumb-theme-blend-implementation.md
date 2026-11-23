# Blend the Dark-Theme Scrollbar Thumb Implementation Plan

## Summary

| Field         | Value                                                                           |
| ------------- | ------------------------------------------------------------------------------- |
| Intent        | Global scrollbar rules consume theme tokens; dark thumb becomes the button face |
| Key decisions | Reuse existing `--scrollbar-*` tokens; add `--scrollbar-thumb-hover-bg`         |
| Open risks    | none                                                                            |

## Change Request Reference

This implementation plan is based on the change request at `docs/change/1.6.9/scrollbar-thumb-theme-blend.md`.

## Best Practices

- Theme variables only - every `var(--*)` reference resolves in all three theme blocks.
- A state class changes colors only - geometry untouched.
- Existing CSS conventions: tokens defined in theme blocks, global rules consume them.

## Audio-Critical Requirements

- Pure CSS token/rule changes; no render path, no audio path. No playback verification needed beyond a visual check.

## Documentation Updates

- `SPECIFICATION.md` - no changes required; it does not document scrollbar colors.
- All other docs - no changes required.

## Step by Step Implementation

**Consume the tokens in the global scrollbar rules**

`::-webkit-scrollbar-track` uses `var(--scrollbar-track-bg)`; `::-webkit-scrollbar-thumb` uses `var(--scrollbar-thumb-bg)`; `::-webkit-scrollbar-thumb:hover` uses the new `var(--scrollbar-thumb-hover-bg)`.

File to modify: `src/App.css`.

**Revalue the theme tokens**

Dark theme (`:root`): `--scrollbar-thumb-bg` becomes `var(--button-bg)` (button face `#2b3043`); add `--scrollbar-thumb-hover-bg: var(--button-hover)` (`#343a52`).

Light theme: add `--scrollbar-thumb-hover-bg: rgba(0, 0, 0, 0.45)` - existing thumb `rgba(0,0,0,0.3)` unchanged.

Contrast theme: add `--scrollbar-thumb-hover-bg: rgba(255, 255, 255, 0.65)` - existing thumb `rgba(255,255,255,0.45)` unchanged.

## Implementation Order

1. Update theme tokens (three blocks)
2. Update the global scrollbar rules
3. Run verification loop

## Testing Strategy

- `typecheck` / `lint` / `format` / `build` - CSS validity.
- Live probe in `vite preview`: computed `background-color` of a rendered `::-webkit-scrollbar-thumb` is not directly readable, so verify by screenshot or by resolving the tokens on `:root` (`getComputedStyle(document.documentElement).getPropertyValue('--scrollbar-thumb-bg')` == `var(--button-bg)` → `#2b3043`) and that the global rules reference the tokens.

## Verification

- Run `npm run typecheck`, `npm run lint`, `npm run format`, `npm run build`
- Run `npm test` (regression net)
- Visual check of a scrolled pane in dark theme via the preview probe

Selected verification options: completeness check, test-suite run, and code review - the reviewer is the project owner under independent verification.

## Refinements

- After the first delivery the rendered thumb still read light in non-WebKit contexts. The plan was extended with the standards-track channel: a universal `scrollbar-color` / `scrollbar-width: thin` pair bound to the same tokens (covers Firefox and other engines that ignore `::-webkit-scrollbar`), plus `color-scheme` per theme variant (`dark` on `.app`, `light` under `.light`, `dark` under `.contrast`) so UA-rendered scrollbar chrome follows the variant. `.track-content`'s explicit `scrollbar-width: none` still wins over the universal rule by specificity, so the hidden track scrollbar stays hidden.
- Verification added a cross-engine probe: `scrollbar-color` resolves to `rgb(43, 48, 67) rgba(0, 0, 0, 0.25)` and `color-scheme` to `dark` in both Chromium and Firefox on the built app.
