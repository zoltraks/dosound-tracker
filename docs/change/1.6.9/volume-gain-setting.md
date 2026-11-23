# Add volume gain setting

**Type:** Feature

## Summary

| Field         | Value                                                                                                                                                                                                                                                          |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Intent        | Give the user a master volume control - a SOUND settings slider with live preview, a persistent storage key, a compact header slider on wide screens, and a song title centered on the full header width. Also correct the single-chip stereo select label.    |
| Key decisions | Volume is a 0-100 percent draft setting defaulting to 100 (unity gain, current loudness preserved). It post-processes the shared mix bus like MONO and CROSSTALK and never reaches export paths. The header slider is a direct committed control, not a draft. |
| Open risks    | `ocate buttons` in the request read as the header octave selector - the slider sits directly before it in the right cluster. Long song titles can visually overlap the side clusters near the compact breakpoint.                                              |

## Description

The SOUND category of the settings modal gains a Volume slider row placed directly after Sound engine and before Mono. The slider covers 0 to 100 percent in steps of 1 and displays the current percent, matching the crosstalk row treatment. The default is 100 percent, which preserves the current output level.

The value follows the MONO and CROSSTALK draft semantics. It previews live while the modal is open, OK commits it, Cancel restores the committed value, and RESET restores the default. The committed value persists under the `dosound-tracker-volume` storage key, and the settings YAML file carries it as `sound.volume` under the unchanged format version 1. A missing or malformed member falls back to the default.

On the wide-screen layout the header shows a compact volume slider in the right-hand cluster, placed directly before the octave selector. The slider applies immediately and persists without opening the settings modal. The compact layout hides it together with the other wide-only header controls.

The header song title centers on the full width of the header rather than on the center column between the unequal side clusters.

The gain applies to the summed stereo bus after the crosstalk crossfade, so it covers both sound engines, both chips, live playback, and instrument previews. The diagnostic test tone follows the same gain. All export formats are unchanged - the control is monitor-only.

When the song runs a single chip, the stereo mode select for chip 1 reads "Stereo chip" instead of "Stereo chip 1". A two-chip song keeps "Stereo chip 1" and "Stereo chip 2".

## Use Cases

- When the user drags the header volume slider, playback loudness changes immediately and the value survives a reload.
- When the user sets Volume in settings and presses OK, the value commits; Cancel restores the committed value.
- When a settings file without `sound.volume` loads, the slider falls back to 100 percent.
- When a single-chip song is loaded, the stereo select reads "Stereo chip"; enabling Two chips restores "Stereo chip 1" and "Stereo chip 2".

## Hints

- The post-mix bus in `useAudioSetup` already hosts the crosstalk crossfade - a master gain node slots after the merger and ramps through `setTargetAtTime` like the crosstalk gains.
- `useLocalStorageState` is the established hook for preferences that persist outside the settings commit path, which the header slider needs.
- The emitted-YAML golden files pin the settings document bytes - regenerating them is a deliberate re-baseline of the format contract.
- Header geometry claims - title centering, slider placement, breakpoint hiding - verify by measuring the running build per `TESTING.md`, not by the automated loop alone.

## Out of Scope

- Per-channel or per-instrument volume controls.
- Boost above 100 percent.
- Any change to export or render paths - WAV and the register-stream formats keep their current levels.
