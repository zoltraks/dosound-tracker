# Specification Audit - Borderless Octave Panel

## Document Information

|            |                                                             |
| ---------- | ----------------------------------------------------------- |
| Change     | `docs/change/1.6.9/borderless-octave-panel.md`              |
| Plan       | `docs/plan/1.6.9/borderless-octave-panel-implementation.md` |
| Audit Date | 2026-11-22                                                  |

## Completeness

| Requirement                                  | Covering plan step                                     |
| -------------------------------------------- | ------------------------------------------------------ |
| Panel loses all chrome, buttons only         | Restyle the octave row                                 |
| Buttons styled like other header buttons     | Restyle the octave row (theme-toggle treatment)        |
| Glow with transition on every selection path | Rebuild the octave row (value-driven `flashOctave`)    |
| Flash on same-octave reselect                | Rebuild the octave row (click-triggered flash)         |
| Hover color change                           | Restyle the octave row (`var(--hover-bg)`)             |
| TAB skips octave, never an active section    | Remove the octave navigation section, repaint defaults |
| Space guard keeps swallowing                 | Repaint navigation defaults                            |
| Legacy `octave` cursor falls back on restore | Verified in `parseEditorCursor` - no step needed       |

No uncovered requirements and no orphan steps.

## Ambiguity

- "glow briefly" - resolved: `OCTAVE_FLASH_MS` of 600 ms, recorded in the plan step.
- "style of other buttons" - resolved: the `.theme-toggle` treatment is named explicitly in the plan and the record.

## Implementability

- `NAVIGATION_ORDER` carries `'octave'` at index 1 in `src/constants/navigation.ts` - verified.
- `useKeyboardNavigation.ts` lines 18 and 27 hold the defaults named in the plan, and the space guard at lines 117-146 carries both clauses the plan edits - verified.
- `HeaderPanel.tsx` holds every symbol the plan removes (`octaveRef`, `isOctaveActive`, both key handlers, the focus effect, the preview plumbing) - verified.
- The `App.tsx` `HeaderPanel` call site passes exactly the props being removed - verified.
- `App.css` holds the `.octave-selection` block and the dead `.octave-selector`/`.octave-header`/`.octave-buttons`/generic `.octave-button` block; a tree-wide grep confirms no markup uses `.octave-selector`, `.octave-header`, or `.octave-buttons` - verified.
- Every token the restyle references (`--border-color`, `--text-primary`, `--fs-lg`, `--hover-bg`, `--active-bg`, `--active-border`, `--active-glow`) resolves in all three theme blocks - verified.
- `.flash` collides with no existing class - verified.
- `parseEditorCursor` rejects section names outside `NAVIGATION_ORDER` and falls back to the track section, so a persisted `octave` cursor degrades without migration - verified.
- `focusedElement.ts` keeps `.octave-selection` as a landmark scope, and the class is preserved - verified.
- No MIDI input path mutates the current octave (`useMidiMessageProcessing` handles note on/off and CC monitoring only); the value-driven flash needs no MIDI step - verified.

## Fidelity

- Enumeration fidelity: every record requirement maps to a step; the only encoded constants are `OCTAVE_FLASH_MS` (600) and the untouched `MIN_OCTAVE`/`MAX_OCTAVE` bounds.
- Vocabulary freeze: class names `.octave-selection`, `.octave-button`, `.active`, `.flash` appear once each in record and plan.
- Cross-party parity: the `HeaderPanelProps` removal and the `App.tsx` call site are paired steps; the test prop fix is recorded.
- Boundary decisions: the stored `octave` cursor falls back through `parseEditorCursor`; the focus-restore scope and the e2e bounding-box probe keep the `.octave-selection` class; the piano arrow shortcut stays as the surviving keyboard path.
- One deviation resolved during audit: the mount-skip flag became a previous-octave ref so a StrictMode remount cannot flash at startup.

## Findings Returned to Planning

| Finding | Section | Required Closure |
| ------- | ------- | ---------------- |
| none    |         |                  |
