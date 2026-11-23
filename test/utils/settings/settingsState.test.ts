import { describe, it, expect, beforeEach } from 'vitest';
import {
  loadSettings,
  normalizeSettings,
  readFlag,
  readPercent,
  writeSettingKeys,
} from '../../../src/utils/settings/settingsState.ts';
import { DEFAULT_SETTINGS } from '../../../src/types/settings.ts';
import { StorageKeys } from '../../../src/utils/storage/storageKeys.ts';

describe('settingsState', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('loadSettings returns defaults when storage is empty', () => {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('loadSettings maps stored values to the committed settings', () => {
    localStorage.setItem(StorageKeys.THEME, 'light');
    localStorage.setItem(StorageKeys.TEXT_SCALE, '150');
    localStorage.setItem(StorageKeys.TRACK_BACKGROUND_ENABLED, '0');
    localStorage.setItem(StorageKeys.PASTE_TRACK_MODE, 'overwriteAll');
    localStorage.setItem(StorageKeys.STARTUP_TONE, 'off');
    localStorage.setItem(StorageKeys.RESTORE_CURSOR, 'off');
    localStorage.setItem(StorageKeys.RESTORE_VIEW, 'off');
    localStorage.setItem(StorageKeys.PASTE_CONFIRM, 'on');
    localStorage.setItem(StorageKeys.SOUND_ENGINE, 'ayumi');
    localStorage.setItem(StorageKeys.VOLUME, '60');

    const settings = loadSettings();
    try {
      expect(settings).toEqual({
        general: {
          theme: 'light',
          textScale: '150',
          trackBackground: false,
          startupTone: false,
          visibleTracks: 3,
        },
        editor: {
          restoreCursor: false,
          restoreView: false,
          pasteTrackMode: 'overwriteAll',
          confirmPaste: true,
        },
        sound: { engine: 'ayumi', mono: false, crosstalk: 0, volume: 60 },
      });
    } catch (error) {
      console.log('loaded settings:', settings);
      throw error;
    }
  });

  it('loadSettings accepts the contrast theme', () => {
    localStorage.setItem(StorageKeys.THEME, 'contrast');
    const settings = loadSettings();
    try {
      expect(settings.general.theme).toBe('contrast');
    } catch (error) {
      console.log('loaded theme:', settings.general.theme);
      throw error;
    }
  });

  it('loadSettings falls back on corrupt values', () => {
    localStorage.setItem(StorageKeys.THEME, 'banana');
    localStorage.setItem(StorageKeys.TEXT_SCALE, '999');
    localStorage.setItem(StorageKeys.TRACK_BACKGROUND_ENABLED, 'yes');
    localStorage.setItem(StorageKeys.PASTE_TRACK_MODE, 'nothing');
    localStorage.setItem(StorageKeys.STARTUP_TONE, 'junk');
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('readFlag maps on and off and defaults otherwise', () => {
    expect(readFlag(StorageKeys.STARTUP_TONE, true)).toBe(true);
    localStorage.setItem(StorageKeys.STARTUP_TONE, 'off');
    expect(readFlag(StorageKeys.STARTUP_TONE, true)).toBe(false);
    localStorage.setItem(StorageKeys.STARTUP_TONE, 'on');
    expect(readFlag(StorageKeys.STARTUP_TONE, false)).toBe(true);
    localStorage.setItem(StorageKeys.STARTUP_TONE, 'bogus');
    expect(readFlag(StorageKeys.STARTUP_TONE, false)).toBe(false);
  });

  it('writeSettingKeys writes the three toggle keys and the engine key', () => {
    writeSettingKeys({
      general: {
        theme: 'dark',
        textScale: '100',
        trackBackground: true,
        startupTone: false,
        visibleTracks: 3,
      },
      editor: {
        restoreCursor: true,
        restoreView: false,
        pasteTrackMode: 'replace',
        confirmPaste: false,
      },
      sound: { engine: 'ayumi', mono: false, crosstalk: 0, volume: 100 },
    });
    try {
      expect(localStorage.getItem(StorageKeys.STARTUP_TONE)).toBe('off');
      expect(localStorage.getItem(StorageKeys.RESTORE_CURSOR)).toBe('on');
      expect(localStorage.getItem(StorageKeys.RESTORE_VIEW)).toBe('off');
      expect(localStorage.getItem(StorageKeys.PASTE_CONFIRM)).toBe('off');
      expect(localStorage.getItem(StorageKeys.SOUND_ENGINE)).toBe('ayumi');
    } catch (error) {
      console.log('flag keys:', localStorage.getItem(StorageKeys.STARTUP_TONE));
      throw error;
    }
  });

  it('normalizeSettings merges partial input onto the defaults', () => {
    const normalized = normalizeSettings({ general: { theme: 'light' } });
    try {
      expect(normalized).toEqual({
        ...DEFAULT_SETTINGS,
        general: { ...DEFAULT_SETTINGS.general, theme: 'light' },
      });
    } catch (error) {
      console.log('normalized:', normalized);
      throw error;
    }
  });

  it('normalizeSettings rejects malformed members and honors a custom base', () => {
    const base = {
      general: {
        theme: 'light' as const,
        textScale: '125' as const,
        trackBackground: false,
        startupTone: false,
        visibleTracks: 3 as const,
      },
      editor: {
        restoreCursor: false,
        restoreView: false,
        pasteTrackMode: 'overwriteEmpty' as const,
        confirmPaste: true,
      },
      sound: { engine: 'ayumi' as const, mono: false, crosstalk: 0, volume: 100 },
    };
    const normalized = normalizeSettings(
      {
        general: { theme: 'neon', textScale: 'huge' },
        editor: { pasteTrackMode: 'sideways' },
        sound: { engine: 'bogus' },
      },
      base,
    );
    expect(normalized).toEqual(base);
  });

  it('normalizeSettings clamps crosstalk into 0-100 and defaults mono', () => {
    const normalized = normalizeSettings({
      sound: { crosstalk: 140, mono: 'yes' },
    });
    expect(normalized.sound.crosstalk).toBe(100);
    expect(normalized.sound.mono).toBe(DEFAULT_SETTINGS.sound.mono);

    const negative = normalizeSettings({ sound: { crosstalk: -5 } });
    expect(negative.sound.crosstalk).toBe(0);

    const fractional = normalizeSettings({ sound: { crosstalk: 42.6 } });
    expect(fractional.sound.crosstalk).toBe(43);
  });

  it('normalizeSettings clamps volume into 0-100 and defaults when absent', () => {
    expect(normalizeSettings({ sound: { volume: 250 } }).sound.volume).toBe(100);
    expect(normalizeSettings({ sound: { volume: -5 } }).sound.volume).toBe(0);
    expect(normalizeSettings({ sound: { volume: 42.6 } }).sound.volume).toBe(43);
    expect(normalizeSettings({ sound: {} }).sound.volume).toBe(DEFAULT_SETTINGS.sound.volume);
  });

  it('readPercent reads a 0-100 integer and falls back on absent or corrupt values', () => {
    expect(readPercent(StorageKeys.VOLUME, 100)).toBe(100);
    localStorage.setItem(StorageKeys.VOLUME, '60');
    expect(readPercent(StorageKeys.VOLUME, 100)).toBe(60);
    localStorage.setItem(StorageKeys.VOLUME, '140');
    expect(readPercent(StorageKeys.VOLUME, 100)).toBe(100);
    localStorage.setItem(StorageKeys.VOLUME, '-5');
    expect(readPercent(StorageKeys.VOLUME, 100)).toBe(0);
    localStorage.setItem(StorageKeys.VOLUME, 'bogus');
    expect(readPercent(StorageKeys.VOLUME, 100)).toBe(100);
    localStorage.setItem(StorageKeys.VOLUME, '');
    expect(readPercent(StorageKeys.VOLUME, 100)).toBe(100);
  });

  it('normalizeSettings handles non-object input', () => {
    expect(normalizeSettings('junk')).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings(42)).toEqual(DEFAULT_SETTINGS);
  });
});
