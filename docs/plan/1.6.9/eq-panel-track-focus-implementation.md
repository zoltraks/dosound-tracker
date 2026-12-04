# Keep EQ Mute Toggles From Stealing Track Focus Implementation Plan

## Summary

| Field         | Value                                                                   |
| ------------- | ----------------------------------------------------------------------- |
| Intent        | Preserve track editing focus across EQ mute clicks                      |
| Key decisions | Prevent the mouse-down default instead of moving focus programmatically |
| Open risks    | `none`                                                                  |

The summary block precedes the detailed sections and is refreshed when the
record's decisions or risks change.

## Change Request Reference

This implementation plan is based on the change request at `docs/change/1.6.9/eq-panel-track-focus.md`.

## Best Practices

Follow TypeScript and React engineering standards from `docs/standard/typescript-react-development.md`:

- Functional components only with proper TypeScript interfaces.
- Props interface named with the `Props` suffix.
- Destructure props in the function signature.
- Maintain accessibility with proper ARIA attributes.
- Keep components focused on a single responsibility.
- No abbreviations in identifiers.
- Cover normal cases and regression paths with component tests.

## Audio-Critical Requirements

The change touches the control that toggles a channel mute, but it does not modify audio playback timing, sequencer scheduling, sound-engine code, mute-state storage, callback dependencies, or audio-path state management.

- React render timing is unaffected.
- No `useCallback` or `useMemo` dependency changes.
- No state management pattern changes in audio paths.
- No YM2149 emulator or SoundDriver changes.
- Manual playback timing verification is not required; the verification instead proves that the mute click still reaches the existing callback.

## Documentation Updates

Per project guidelines, update the active documentation set before any source code modifications.

- `docs/PROJECT.md` - record the editing-continuity requirement under keyboard input.
- `docs/SPECIFICATION.md` - record the EQ mouse-press input rule.
- `public/MANUAL.md` - record the user-visible focus behavior and correct the stale channel-count wording in the touched EQ section.
- `docs/ARCHITECTURE.md` - no changes required; no structural boundary changes.
- `FORMAT.md` - no changes required; no file-format changes.

## Type and State Updates

No TypeScript interfaces, type aliases, schemas, union types, stores, state properties, or actions change.

## Step by Step Implementation

**Document the editing-continuity behavior**

Update the owning documentation before source code so the requirement and input contract describe the intended behavior first.

Files to modify: `docs/PROJECT.md`, `docs/SPECIFICATION.md`, `public/MANUAL.md`.

**Prevent the browser focus transfer**

Prevent the default mouse-down behavior on the EQ volume bar.
The click event still fires, so the existing mute toggle callback is preserved while the browser does not move DOM focus to the document body.

File to modify: `src/components/song/EQPanel.tsx`.

```tsx
<div
  className={`volume-bar ${channelMutes[index] ? 'muted' : ''}`}
  role="button"
  aria-label={`${channelMutes[index] ? 'Unmute' : 'Mute'} channel ${String.fromCharCode(65 + index)}`}
  onMouseDown={(event) => event.preventDefault()}
  onClick={() => onToggleChannelMute(index)}
>
```

**Cover the press prevention in component tests**

Extend the EQ component tests so the mouse-down default is prevented and the click still toggles the mute callback.

File to modify: `test/components/song/EQPanel.test.tsx`.

```tsx
const bar = container.querySelectorAll('.volume-bar')[1] as HTMLElement;
expect(fireEvent.mouseDown(bar)).toBe(false);
fireEvent.click(bar);
expect(onToggleChannelMute).toHaveBeenCalledWith(1);
```

**Cover the editing flow end to end**

Add a real-browser regression that follows the reporter's flow: focus a track cell, click an EQ bar, prove the mute state changes, prove the track panel remains focused, and prove note entry still works.

File to modify: `e2e/smoke.spec.ts`.

```tsx
test('keeps track editing focus after an EQ mute click', async ({ page }) => {
  await gotoApp(page);
  const trackPanel = page.locator('.track-panel.track-a');
  const cell = trackPanel.locator('.track-line .note-text').nth(1);
  await cell.click();
  await expect(trackPanel).toBeFocused();
  await page.locator('.eq-panel .volume-bar').first().click();
  await expect(page.locator('.eq-panel .volume-bar').first()).toHaveClass(/muted/);
  await expect(trackPanel).toBeFocused();
  await page.keyboard.press('z');
  await expect(cell).toHaveText(/^C-\d 00$/);
});
```

## Implementation Order

1. Update documentation.
2. Establish the pre-change verification baseline.
3. Implement the EQ panel mouse-down handling.
4. Add or update tests.
5. Run the targeted verification loop.
6. Run the full verification loop.
7. Run the live-browser focus verification.

## Testing Strategy

**Component tests**

Update `test/components/song/EQPanel.test.tsx`.

- Mouse-down on a volume bar is prevented.
- The click after that press still calls `onToggleChannelMute` with the clicked channel index.
- Existing meter and muted-rendering cases continue to pass.

**End-to-end tests**

Update `e2e/smoke.spec.ts`.

- Track panel is focused after clicking a track cell.
- EQ bar toggles to the muted class.
- Track panel remains focused after the EQ click.
- A note key pressed immediately afterward enters a note in the active track.

## Verification

Run the verification loop in this order. The implementation is complete only when all steps pass with zero errors and zero warnings.

- Run `npm run typecheck`.
- Run `npm run lint`.
- Run `npm run format`.
- Run `npm run build`.
- Run `npm test`.
- Run targeted component tests during implementation.
- Run a live-browser focus probe against the built or development application.
- Run the targeted Playwright regression when a local browser runtime is available; otherwise report the runtime limitation explicitly and do not claim the e2e pass.

Selected verification options: completeness check, test-suite run, and code review - the reviewer is the project owner under independent verification.
