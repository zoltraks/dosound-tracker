# Warn modally when the sequencer cannot start

**Type:** Fix

## Summary

| Field         | Value                                                                                                                                                                                     |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Intent        | When the AudioWorklet-based sequencer cannot initialize - an insecure origin (non-localhost http URL such as a LAN IP) or a failed module load - surface a modal warning, not silence.    |
| Key decisions | The existing `InformationModal` string-state pattern carries the warning: `useSequencer` owns a `sequencerError` message that reaches the info-modal group through `usePlaybackControls`. |
| Open risks    | None identified - the modal is additive and the console error remains for diagnostics.                                                                                                    |

## Description

`useSequencer` skips worklet-node creation when `audioContext.audioWorklet` is undefined - the case on every non-secure origin (`http://<LAN-IP>` or a plain hostname). Before this change the failure was invisible: PLAY latched its pressed state while every start message queued forever. A console error was added in the same window; this change completes the surface by also showing a modal that names the cause and the fix (localhost, 127.0.0.1, or HTTPS).

The same modal state covers the `addModule` rejection path, which previously failed just as silently in secure contexts.

## Use Cases

- When the app is served from `http://192.168.56.1:8008` (or any non-localhost http origin) in any browser, a modal explains that playback requires a secure context and tells the user to use localhost or HTTPS.
- When the worklet module fails to load on a secure origin, the modal reports the initialization failure instead of a dead play button.

## Hints

- `buildInfoModals` + `InformationModalGroup` + `useModalManager` already implement the string-state error modal flow end to end, including Escape and Enter dismissal - `sequencerError` joins that list.
- The `audioContext === null` render phase must stay quiet: the context lands after mount, so only a real context missing `audioWorklet` sets the error.

## Out of Scope

- A `setInterval` sequencer fallback for insecure origins.
- HTTPS dev-server setup.
