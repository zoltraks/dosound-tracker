export const NAVIGATION_ORDER = [
  'piano',
  'commands',
  'trackA',
  'trackB',
  'trackC',
  'trackD',
  'trackE',
  'trackF',
  'mode',
  'volume',
  'shift',
  'pitch',
  'noise',
  'songInfo',
  'playlist',
  'instrumentList',
] as const;

export type NavigationSection = (typeof NAVIGATION_ORDER)[number];

export const KEYBOARD_SHORTCUTS = {
  // Navigation
  TAB: 'nextSection',
  'SHIFT+TAB': 'previousSection',
  ARROW_UP: 'previousLine',
  ARROW_DOWN: 'nextLine',
  ARROW_LEFT: 'previousColumn',
  ARROW_RIGHT: 'nextColumn',
  'ALT+1': 'focusTrackA',
  'ALT+2': 'focusTrackB',
  'ALT+3': 'focusTrackC',
  'CTRL+SPACE': 'togglePianoFocus',
  'SHIFT+PAGEUP': 'previousSongLine',
  'SHIFT+PAGEDOWN': 'nextSongLine',
  'ALT+PAGEUP': 'previousInstrument',
  'ALT+PAGEDOWN': 'nextInstrument',

  // Editing
  SPACE: 'clearPosition',
  'SHIFT+SPACE': 'noteOff',
  'CTRL+-': 'previousInstrument',
  'CTRL+PLUS': 'nextInstrument',

  // Octave
  'SHIFT+0': 'octave0',
  'SHIFT+1': 'octave1',
  'SHIFT+2': 'octave2',
  'SHIFT+3': 'octave3',
  'SHIFT+4': 'octave4',
  'SHIFT+5': 'octave5',
  'SHIFT+6': 'octave6',
  'SHIFT+7': 'octave7',

  // Track clipboard
  'CTRL+C': 'copyTrack',
  'CTRL+X': 'cutTrack',
  'CTRL+V': 'pasteTrack',

  // History
  'CTRL+Z': 'undo',
  'CTRL+Y': 'redo',
  'CTRL+SHIFT+Z': 'redo',

  // Playback
  F2: 'playLine',
  'ALT+5': 'playLineFromStart',
  'ALT+6': 'playLine',
  'ALT+8': 'stopPlayback',
  ESC: 'stopPlayback',

  // File operations
  'CTRL+N': 'newSong',
  'CTRL+O': 'loadSong',
  'CTRL+S': 'saveSong',
  'CTRL+I': 'newInstrument',
} as const;

export type KeyboardShortcut = keyof typeof KEYBOARD_SHORTCUTS;
