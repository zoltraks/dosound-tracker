import { cleanup, renderHook, act } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useSoundPreferences } from '../../../src/hooks/audio/useSoundPreferences.ts';
import { DEFAULT_SETTINGS } from '../../../src/types/settings.ts';
import { StorageKeys } from '../../../src/utils/storage/storageKeys.ts';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('useSoundPreferences', () => {
  it('resolves committed defaults when storage is empty', () => {
    const { result } = renderHook(() => useSoundPreferences({ isSettingsOpen: false }));
    expect(result.current).toMatchObject({
      soundEngineId: DEFAULT_SETTINGS.sound.engine,
      monoEnabled: DEFAULT_SETTINGS.sound.mono,
      crosstalk: DEFAULT_SETTINGS.sound.crosstalk,
      volume: DEFAULT_SETTINGS.sound.volume,
      effectiveMono: DEFAULT_SETTINGS.sound.mono,
      effectiveCrosstalk: DEFAULT_SETTINGS.sound.crosstalk,
      effectiveVolume: DEFAULT_SETTINGS.sound.volume,
    });
  });

  it('loads the committed sound settings from storage', () => {
    localStorage.setItem(StorageKeys.SOUND_ENGINE, 'ayumi');
    localStorage.setItem(StorageKeys.MONO, 'on');
    localStorage.setItem(StorageKeys.CROSSTALK, '50');
    localStorage.setItem(StorageKeys.VOLUME, '60');
    const { result } = renderHook(() => useSoundPreferences({ isSettingsOpen: false }));
    expect(result.current).toMatchObject({
      soundEngineId: 'ayumi',
      monoEnabled: true,
      crosstalk: 50,
      volume: 60,
      effectiveMono: true,
      effectiveCrosstalk: 50,
      effectiveVolume: 60,
    });
  });

  it('persists volume changes to storage immediately', () => {
    const { result } = renderHook(() => useSoundPreferences({ isSettingsOpen: false }));
    act(() => {
      result.current.setVolume(35);
    });
    expect(result.current.volume).toBe(35);
    expect(result.current.effectiveVolume).toBe(35);
    expect(localStorage.getItem(StorageKeys.VOLUME)).toBe('35');
  });

  it('previews the settings draft while the modal is open', () => {
    const { result, rerender } = renderHook(
      ({ isSettingsOpen }) => useSoundPreferences({ isSettingsOpen }),
      { initialProps: { isSettingsOpen: true } },
    );
    act(() => {
      result.current.setSettingsSoundPreview({ mono: true, crosstalk: 80, volume: 30 });
    });
    expect(result.current.effectiveMono).toBe(true);
    expect(result.current.effectiveCrosstalk).toBe(80);
    expect(result.current.effectiveVolume).toBe(30);
    expect(result.current.monoEnabled).toBe(false);
    expect(result.current.crosstalk).toBe(0);
    expect(result.current.volume).toBe(DEFAULT_SETTINGS.sound.volume);
    rerender({ isSettingsOpen: false });
    expect(result.current.effectiveMono).toBe(false);
    expect(result.current.effectiveCrosstalk).toBe(0);
    expect(result.current.effectiveVolume).toBe(DEFAULT_SETTINGS.sound.volume);
  });

  it('ignores the draft preview while the modal is closed', () => {
    const { result } = renderHook(() => useSoundPreferences({ isSettingsOpen: false }));
    act(() => {
      result.current.setSettingsSoundPreview({ mono: true, crosstalk: 80, volume: 30 });
    });
    expect(result.current.effectiveMono).toBe(false);
    expect(result.current.effectiveCrosstalk).toBe(0);
    expect(result.current.effectiveVolume).toBe(DEFAULT_SETTINGS.sound.volume);
  });
});
