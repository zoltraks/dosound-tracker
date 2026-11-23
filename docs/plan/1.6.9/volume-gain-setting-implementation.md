# Add Volume Gain Setting Implementation Plan

## Summary

| Field         | Value                                                                                                                                                                                                                                                                                                                                                             |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Intent        | Implement the volume gain change request: a SOUND settings slider with live preview, a persistent storage key, a compact header slider on wide screens, a song title centered on the full header width, and the single-chip stereo select label.                                                                                                                  |
| Key decisions | Volume is a 0-100 percent draft setting defaulting to 100. It post-processes the shared mix bus through a dedicated gain node and never reaches export paths. The header slider persists immediately through `useLocalStorageState` rather than the settings commit path. `writeSettingKeys` does not carry the key, matching the `THEME`/`TEXT_SCALE` precedent. |
| Open risks    | `ocate buttons` in the request read as the header octave selector - the slider sits directly before `.octave-selection` in `.header-right`. Long song titles can visually overlap the side clusters near the compact breakpoint.                                                                                                                                  |

## Change Request Reference

This implementation plan is based on the change request at `docs/change/1.6.9/volume-gain-setting.md`.

## Best Practices

Follow TypeScript and React engineering standards from `docs/standard/typescript-react-development.md`:

- Functional components only with proper TypeScript interfaces
- Props interface named with `Props` suffix
- Destructure props in function signature
- Maintain accessibility with proper ARIA attributes
- Keep components focused on single responsibility
- No abbreviations in identifiers (use full words)

Project conventions applied:

- `useLocalStorageState` in `src/hooks/storage/` is the shared hook for localStorage-backed state that persists outside the settings commit path.
- State derived from other state or props is computed during render, never through `useEffect` + `setState`.
- CSS form controls inside flex rows take `min-width: 0` and inherit typography; glyphs that must render as emoji carry U+FE0F.
- State classes change colors only - no geometry mutations.

## Audio-Critical Requirements

- The change adds one `AudioNode` (`GainNode`) between the crosstalk merger and `AudioContext.destination` inside `useAudioSetup`. It does not touch the sequencer, the engines, envelope timing, or any callback on the audio path.
- Gain changes ramp through `setTargetAtTime` with the same 0.05 s time constant as the crosstalk gains, avoiding zipper noise.
- The live-update effect mirrors the existing crosstalk effect: a ref keeps a mid-flight bus rebuild consistent, and the effect only writes `AudioParam`s.
- `useLocalStorageState` writes happen on UI events, never on the audio path.
- No new linting exceptions are expected; the accepted warnings in `SPECIFICATION.md` are unchanged.
- Audio playback must be manually verified after the change: slider response, settings live preview, and Cancel revert.

Consult `SPECIFICATION.md` for the audio-critical development principles before making any changes to audio-related code.

## Documentation Updates

Per project guidelines, update the active documentation set before any source code modifications.

- `PROJECT.md` - F-17 gains the volume setting, its persistence key, live preview, header slider, centered title, and the single-chip stereo label.
- `ARCHITECTURE.md` - the stereo decision paragraph extends the MONO/CROSSTALK post-processing sentence with the master gain.
- `SPECIFICATION.md` - the Sound Engines bus paragraph gains the master gain node; Session Persistence gains the `VOLUME` key, the preview plumbing, and the header control.
- `FORMAT.md` - the SETTINGS example gains `sound.volume` and repairs the stale omissions (`visibleTracks`, `mono`, `crosstalk`) in the same block.
- `public/MANUAL.md` - the SOUND category description, the live-preview note, and the persistence list gain the volume control.

## Type and State Updates

**Type definitions**

`SettingsValues.sound` gains `volume: number` (integer percent, 0-100). `SettingsSoundPreview` gains `volume: number` so the draft previews live. `DEFAULT_SETTINGS.sound.volume` is `100`.

File to modify: `src/types/settings.ts`.

```typescript
sound: {
  engine: SoundEngineId;
  mono: boolean;
  crosstalk: number;
  volume: number;
}
```

**State store modifications**

No Zustand store changes. `useSoundPreferences` gains `volume`/`setVolume` backed by `useLocalStorageState` under `StorageKeys.VOLUME` and `effectiveVolume` resolved through the settings draft preview, matching `effectiveMono`/`effectiveCrosstalk`. Affected consumers: `useAudioSetup` (new parameter), `useSettingsSession` (new params), `HeaderPanel` (new props).

## Step by Step Implementation

**Documentation**

Apply the documentation updates listed above before touching source.

**Settings state and storage**

Add `StorageKeys.VOLUME`, extend `SettingsValues`, `DEFAULT_SETTINGS`, `SettingsSoundPreview`, `loadSettings`, and `normalizeSettings`. Reuse the existing 0-100 integer normalizer for volume.

Files to modify: `src/utils/storage/storageKeys.ts`, `src/types/settings.ts`, `src/utils/settings/settingsState.ts`.

**Preference and session plumbing**

`useSoundPreferences` owns the committed volume through `useLocalStorageState` and resolves `effectiveVolume` through the draft preview. `useSettingsSession` takes `volume`/`setVolume`, adds the value to the preview payload and the commit path, and refreshes `committedSettings` when volume changes. `App.tsx` wires the new values into `useAudioSetup`, `useSettingsSession`, and `HeaderPanel`.

Files to modify: `src/hooks/audio/useSoundPreferences.ts`, `src/hooks/modal/useSettingsSession.ts`, `src/App.tsx`.

**Master gain on the mix bus**

`useAudioSetup` gains a trailing `volume` parameter on the 0..1 scale. The bus build creates a `masterGain` node after the crosstalk gains, connects `merger` through it to `audioContext.destination`, initializes its gain from a ref, and a dedicated effect ramps `setTargetAtTime` on change. The test tone connects through the master gain when present. Cleanup disconnects the node.

File to modify: `src/hooks/audio/useAudioSetup.ts`.

**Settings modal rows**

The SOUND category gains a Volume slider row (`#settings-volume`) directly after Sound engine, matching the crosstalk row shape. The chip-1 stereo select label reads "Stereo chip" when `songTwoChip` is false and "Stereo chip 1" when true.

File to modify: `src/modals/settings/SettingsModal.tsx`.

**Header slider and title centering**

`HeaderPanel` gains `volume` and `onVolumeChange` props and renders a compact slider (speaker glyph plus range input, `aria-label="Volume"`) inside `.header-right` directly before `.octave-selection`. `.header-center` centers on the full `.header-panel` width via absolute positioning. `.header-volume` takes compact flex styling and hides inside the existing compact media query.

Files to modify: `src/components/shell/HeaderPanel.tsx`, `src/App.css`.

**Tests**

Update every `SettingsValues` literal and affected assertion, add the new coverage listed in the testing strategy, and regenerate the settings YAML golden files.

## Implementation Order

Execute the steps above in this sequence.

1. Run the pre-change baseline verification loop
2. Update documentation
3. Write the plan document (this file, on confirmation)
4. Update types, storage keys, and settings state
5. Update preference and session hooks plus `App.tsx` wiring
6. Add the master gain to `useAudioSetup`
7. Update the settings modal and header panel plus `App.css`
8. Update and add tests, regenerate goldens
9. Run the targeted verification loop per iteration and the full loop at completion
10. Run `npm run test:e2e`
11. Measure header geometry and verify audio behaviour manually

## Testing Strategy

**Unit tests**

- `test/utils/settings/settingsState.test.ts` - volume normalization, clamping, load fallback, and `DEFAULT_SETTINGS` equality updates.
- `test/hooks/audio/useSoundPreferences.test.tsx` - committed default, stored value load, live preview resolution, and persistence on change.
- `test/hooks/audio/useAudioSetup.test.tsx` - master gain node creation order, initial gain value, and `setTargetAtTime` ramp on volume change.
- `test/utils/yaml/yamlEmission.test.ts` - `edgeSettings` literal update plus deliberate golden regeneration for `settings-default.yaml` and `settings-nondefault.yaml`.

**Integration tests**

- `test/hooks/modal/useSettingsSession.test.tsx` - params and draft literals, preview payload carrying `volume`, commit calling `setVolume`.
- `test/modals/settings/SettingsModal.test.tsx` - the Volume row renders under SOUND and edits the draft; the stereo select label switches between "Stereo chip" and "Stereo chip 1"/"Stereo chip 2" with the chip count.
- `test/components/shell/HeaderPanel.test.tsx` - required prop updates and the header slider firing `onVolumeChange`.
- `test/utils/storage/uiState.test.ts` - `SettingsValues` literal updates where the draft shape is constructed.

## Verification

- Pre-change baseline: full verification loop before the first code modification.
- Targeted loop (`typecheck -> lint -> format -> build -> targeted tests`) after each implementation step.
- Full loop (`npm test` unfiltered) at completion - zero errors, zero warnings.
- `npm run test:e2e` for the web bundle slice.
- Manual verification: header title centered at wide viewport, slider visible before the octave buttons and hidden at the compact breakpoint, slider loudness response during playback, settings live preview, and Cancel revert.
