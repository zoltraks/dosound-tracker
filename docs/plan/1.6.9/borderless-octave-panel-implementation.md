# Make the Header Octave Panel a Borderless Button Row Implementation Plan

## Summary

| Field         | Value                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------ |
| Intent        | Implement the borderless octave button row: panel chrome off, button flash on selection    |
| Key decisions | `octave` leaves `NAVIGATION_ORDER`; initial section becomes `piano`; flash is value-driven |
| Open risks    | none                                                                                       |

## Change Request Reference

This implementation plan is based on the change request at `docs/change/1.6.9/borderless-octave-panel.md`.

## Best Practices

Follow TypeScript and React engineering standards from `docs/standard/typescript-react-development.md`:

- Functional components only with proper TypeScript interfaces
- Props interface named with `Props` suffix
- Destructure props in function signature
- Maintain accessibility with proper ARIA attributes
- Keep components focused on single responsibility
- No abbreviations in identifiers (use full words)
- Clear timers on unmount per the standard's Browser Resources rules
- Theme variables only - every `var(--*)` reference must resolve in the theme blocks
- A state class changes colors only - border width, margin, and padding stay in the resting rule

## Audio-Critical Requirements

- Does this change affect React render timing? No - the flash effect runs a `setTimeout` and one state update on octave change, outside every audio path.
- Does this modify `useCallback` or `useMemo` dependencies? The removed handlers were not memoized; remaining components keep their shapes.
- Does this change state management patterns in audio paths? No - the change removes a `usePreviewEnvelope` consumer; the hook itself and every other consumer stay untouched.
- Does this modify the YM2149 emulator or SoundDriver? No.
- Must audio playback be manually tested after the change? Yes - regression verification only, confirming previews and playback still work after the consumer removal.

## Documentation Updates

- `SPECIFICATION.md` - drop `octave` from the navigation-order sentence in the keyboard shortcuts section; drop `HeaderPanel` from the `usePreviewEnvelope` consumer list in the shared-utilities table.
- `PROJECT.md`, `ARCHITECTURE.md`, `FORMAT.md`, `public/MANUAL.md` - no changes required; the octave selector position, persistence keys, and documented shortcuts all stay accurate.

## Type and State Updates

**Type definitions**

`NavigationSection` loses the `'octave'` member through `NAVIGATION_ORDER` - no hand-written union edits.

File to modify: `src/constants/navigation.ts`.

**State store modifications**

None. `useUiStore.currentOctave` already drives the flash through the `currentOctave` prop.

## Step by Step Implementation

**Remove the octave navigation section**

Delete the `'octave'` entry so the cycle reads piano, commands, tracks, mode, volume, shift, pitch, noise, songInfo, playlist, instrumentList.

File to modify: `src/constants/navigation.ts`.

```typescript
export const NAVIGATION_ORDER = [
  'piano',
  'commands',
  'trackA',
  // ...unchanged tail
] as const;
```

**Repaint navigation defaults**

The initial section moves from `octave` to `piano` and `nonPianoSectionRef` to `commands`. The space guard loses the dead `activeSection === 'octave'` clause and keeps `isInOctaveSelection` so a focused octave button still swallows space before it reaches `clearPosition`.

File to modify: `src/hooks/keyboard/useKeyboardNavigation.ts`.

```typescript
const [activeSection, setActiveSectionInternal] = useState<NavigationSection>('piano');
const nonPianoSectionRef = useRef<NavigationSection>('commands');
// space guard:
key === ' ' && (activeSection === 'piano' || isInPianoKeyboard || isInOctaveSelection);
```

**Rebuild the octave row in HeaderPanel**

Remove the section machinery: `octaveRef`, `isOctaveActive`, `handleOctaveKeyDown`, `handleOctaveKeyUp`, the section-focus and preview-stop effect, `tabIndex`, and the click-to-activate handler. Remove the preview plumbing it fed: `usePreviewEnvelope`, `playPreviewNote`, `stopPreview`, `baseKeyData`. Remove the props that served only that path: `activeSection`, `setActiveSection`, `ym2149`, `ym2149ForChannel`, `currentInstrument`, `previewChannel`, `tickIntervalMs`, `onPreviewMidiNoteOn`, `onPreviewMidiNoteOff`, plus their now-unused imports (`SoundEngine`, `Instrument`, `usePreviewEnvelope`, `parseBaseKey`, `KEYBOARD_TO_NOTE`, `MIN_OCTAVE`, `MAX_OCTAVE`, `isModifierChord`, `DEFAULT_SONG_FRAME`, `useRef`, `useEffect` as unused). Add the flash state: `flashOctave`, a timeout ref, a previous-octave ref seeded with `currentOctave`, a `flashOctaveButton` callback that sets the state and rearms an `OCTAVE_FLASH_MS` (600) clear timer, an effect that flashes when `currentOctave` differs from the ref (mount and StrictMode remounts never flash), and an unmount cleanup. The container keeps `className="octave-selection"`, `role="group"`, and `aria-label` - focusable wrapper and key handlers are gone.

File to modify: `src/components/shell/HeaderPanel.tsx`.

```typescript
const [flashOctave, setFlashOctave] = useState<number | null>(null);
// button: className={`octave-button ${currentOctave === i ? 'active' : ''} ${flashOctave === i ? 'flash' : ''}`}
// onClick: flashOctaveButton(i); onOctaveChange(i);
```

**Update the HeaderPanel call site**

Drop the removed props from the JSX in `App.tsx`. No other caller changes - `handleOctaveChange`, piano props, and preview callbacks stay for their remaining consumers.

File to modify: `src/App.tsx`.

**Restyle the octave row**

`.octave-selection` collapses to a transparent flex row: keep `display: flex`, `gap`, and margins; drop the background, border-bottom, box-shadow, and the `active`/`hover`/`active:hover` state rules. `.octave-selection .octave-button` takes the theme-toggle treatment: `background: none`, `border: 1px solid var(--border-color)`, `color: var(--text-primary)`, `padding: 2px 6px`, `font-size: var(--fs-lg)`, `border-radius: 0`, `box-shadow: none`, transitions on background-color, color, border-color, and box-shadow. Hover uses `var(--hover-bg)`, `.active` keeps `var(--active-bg)` / `var(--active-border)`, `.flash` adds the `var(--active-glow)` shadow and a tinted face. Delete the dead `.octave-selector`, `.octave-header`, `.octave-buttons`, and the second generic `.octave-button` block with its `hover` and `current` states - no markup uses them.

File to modify: `src/App.css`.

## Implementation Order

1. Update documentation
2. Update type definitions (`NAVIGATION_ORDER`)
3. Implement UI components (hook defaults, HeaderPanel, App.tsx, App.css)
4. Add or update tests
5. Run verification loop

## Testing Strategy

**Unit tests**

`test/utils/keyboard/keyboardNavigationUtils.test.ts` - replace the `'octave'` probe with `'piano'` so the fallback test exercises a live section; add a check that `'octave'` is absent from `NAVIGATION_ORDER`.

**Component tests**

`test/components/shell/HeaderPanel.test.tsx` - re-render with a live `activeSection` (`piano`) and trimmed props. Retire the space-swallow cases that covered the removed key handlers. New cases: eight buttons render with `aria-pressed` on the current one, a click calls `onOctaveChange` with the index and applies the `flash` class, the container carries no `tabIndex`, and reselecting the current octave still flashes. Timer assertions run under `vi.useFakeTimers()`.

`test/hooks/keyboard/useKeyboardNavigation.test.tsx` - the initial-section expectation moves from `octave` to `piano`; add a TAB cycle check that the octave row is skipped (piano -> commands).

## Verification

Run the verification loop in this order. The implementation is complete only when all steps pass with zero errors and zero warnings.

- Run `npm run typecheck`
- Run `npm run lint`
- Run `npm run format`
- Run `npm run build`
- Run `npm test`
- Run the Playwright smoke suite `npm run test:e2e` as the runnable-artifact slice (the `.octave-selection` bounding-box probe in `e2e/smoke.spec.ts` still resolves)
- Manually verify octave selection by click and by piano arrow keys: flash fires, hover recolors, TAB never lands on the octave row, and note previews plus playback are unaffected

Selected verification options: completeness check, test-suite run, and code review - the reviewer is the project owner under independent verification.

## Refinements

- The mount-skip flag became a previous-octave ref seeded with `currentOctave`, so a StrictMode remount cannot flash at startup - recorded in the specification audit before landing.
- The file-level `eslint-disable react-hooks/exhaustive-deps` header left with the removed handlers - lint flagged it as an unused directive.
- The button rules landed as plain `.octave-button` selectors rather than `.octave-selection`-scoped ones, since the second generic block retired in the same change and the class is now header-only.
- The `.flash` state carries `border-color` plus the `var(--active-glow)` box-shadow only - no face tint - so the current-octave `.active` marker stays legible through the glow.
- The panel keeps `role="group"` and `aria-label` without `tabIndex` - an unfocusable labelled group instead of a bare div.
