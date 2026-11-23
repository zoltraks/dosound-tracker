/**
 * Centralized localStorage key definitions for the DOSOUND Tracker application.
 * This class consolidates all localStorage key usage to ensure consistency
 * and make it easier to manage key names across the application.
 */
export const APPLICATION_STORAGE_PREFIX = 'dosound-tracker-' as const;

export class StorageKeys {
  static readonly DEBUG_MODE = 'dosound-tracker-debug-mode' as const;

  // Export settings
  static readonly EXPORT_TYPE = 'dosound-tracker-export-type' as const;
  static readonly DUMP_MODE = 'dosound-tracker-dump-mode' as const;

  // UI preferences
  static readonly THEME = 'dosound-tracker-theme' as const;
  static readonly TEXT_SCALE = 'dosound-tracker-text-scale' as const;
  static readonly TRANSPOSE_SETTINGS = 'dosound-tracker-transpose-settings' as const;
  static readonly EDITOR_CURSOR = 'dosound-tracker-editor-cursor' as const;
  static readonly FOCUSED_ELEMENT = 'dosound-tracker-focused-element' as const;
  static readonly CURRENT_INSTRUMENT = 'dosound-tracker-current-instrument' as const;
  static readonly SONG_INFO_FIELD = 'dosound-tracker-song-info-field' as const;
  static readonly PLAYLIST_TRACK = 'dosound-tracker-playlist-track' as const;
  static readonly OCTAVE = 'dosound-tracker-octave' as const;
  static readonly ENVELOPE_CURSOR_PREFIX = 'dosound-tracker-envelope-cursor-' as const;
  static readonly INSTRUMENT_OCTAVES = 'dosound-tracker-instrument-octaves' as const;
  static readonly PASTE_TRACK_MODE = 'dosound-tracker-paste-track-mode' as const;
  static readonly TRACK_BACKGROUND_ENABLED = 'dosound-tracker-track-background-enabled' as const;
  static readonly EQ_MUTES = 'dosound-tracker-eq-mutes' as const;
  static readonly COMMAND_PANEL_MOBILE = 'dosound-tracker-command-panel-mobile' as const;
  static readonly DEBUG_INFO_SHOWN = 'dosound-tracker-debug-info-shown' as const;
  static readonly IGNORE_INST_TYPE_WARNING = 'dosound-tracker-ignore-inst-type-warning' as const;
  static readonly STARTUP_TONE = 'dosound-tracker-startup-tone' as const;
  static readonly RESTORE_CURSOR = 'dosound-tracker-restore-cursor' as const;
  static readonly RESTORE_VIEW = 'dosound-tracker-restore-view' as const;
  static readonly SOUND_ENGINE = 'dosound-tracker-sound-engine' as const;
  static readonly TRACK_SELECTION = 'dosound-tracker-track-selection' as const;
  static readonly PASTE_CONFIRM = 'dosound-tracker-paste-confirm' as const;
  static readonly MONO = 'dosound-tracker-mono' as const;
  static readonly CROSSTALK = 'dosound-tracker-crosstalk' as const;
  static readonly VOLUME = 'dosound-tracker-volume' as const;
  static readonly VISIBLE_TRACKS = 'dosound-tracker-visible-tracks' as const;

  static readonly UI_STATE = 'dosound-tracker-ui-state' as const;

  // Data persistence
  static readonly SONG = 'dosound-tracker-song' as const;
  static readonly INSTRUMENT = 'dosound-tracker-instrument' as const;
  static readonly EDIT_HISTORY = 'dosound-tracker-edit-history' as const;

  static readonly MIDI_CONFIGURATION = 'dosound-tracker-midi-configuration' as const;
}
