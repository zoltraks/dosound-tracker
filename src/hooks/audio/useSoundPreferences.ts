import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { SoundEngineId } from '../../constants/sound.ts';
import { DEFAULT_SETTINGS, type SettingsSoundPreview } from '../../types/settings.ts';
import { loadSettings, readPercent } from '../../utils/settings/settingsState.ts';
import { StorageKeys } from '../../utils/storage/storageKeys.ts';
import { useLocalStorageState } from '../storage/useLocalStorageState.ts';

export interface UseSoundPreferencesParams {
  isSettingsOpen: boolean;
}

export interface UseSoundPreferencesResult {
  soundEngineId: SoundEngineId;
  setSoundEngineId: Dispatch<SetStateAction<SoundEngineId>>;
  monoEnabled: boolean;
  setMonoEnabled: Dispatch<SetStateAction<boolean>>;
  crosstalk: number;
  setCrosstalk: Dispatch<SetStateAction<number>>;
  volume: number;
  setVolume: Dispatch<SetStateAction<number>>;
  setSettingsSoundPreview: Dispatch<SetStateAction<SettingsSoundPreview | null>>;
  effectiveMono: boolean;
  effectiveCrosstalk: number;
  effectiveVolume: number;
}

// Sound preferences owned at the composition root: the committed engine,
// mono, and crosstalk values plus the settings-draft preview that resolves
// into the effective triple while the modal is open. One loadSettings()
// parse feeds the three initializers; the draft preview never reaches the
// audio path while the modal is closed. Volume persists through
// useLocalStorageState instead - the header slider writes it outside the
// settings commit path.
//
// The read/write callbacks must stay module-stable: the hook's write
// effect depends on their identity, so inline functions would re-persist
// on every render - a synchronous storage write on the playback tick path.
const readVolume = (): number => readPercent(StorageKeys.VOLUME, DEFAULT_SETTINGS.sound.volume);
const writeVolume = (value: number): string => String(value);

export function useSoundPreferences({
  isSettingsOpen,
}: UseSoundPreferencesParams): UseSoundPreferencesResult {
  const [storedSettings] = useState(loadSettings);
  const [soundEngineId, setSoundEngineId] = useState<SoundEngineId>(storedSettings.sound.engine);
  const [monoEnabled, setMonoEnabled] = useState<boolean>(storedSettings.sound.mono);
  const [crosstalk, setCrosstalk] = useState<number>(storedSettings.sound.crosstalk);
  const [volume, setVolume] = useLocalStorageState<number>(
    StorageKeys.VOLUME,
    DEFAULT_SETTINGS.sound.volume,
    { read: readVolume, write: writeVolume },
  );
  const [settingsSoundPreview, setSettingsSoundPreview] = useState<SettingsSoundPreview | null>(
    null,
  );

  // While the settings modal is open its draft sound values preview live:
  // mono, crosstalk, and volume drive the audio path before commit, and
  // closing restores the committed settings.
  const liveSoundSettings = isSettingsOpen ? settingsSoundPreview : null;
  const effectiveMono = liveSoundSettings?.mono ?? monoEnabled;
  const effectiveCrosstalk = liveSoundSettings?.crosstalk ?? crosstalk;
  const effectiveVolume = liveSoundSettings?.volume ?? volume;

  return {
    soundEngineId,
    setSoundEngineId,
    monoEnabled,
    setMonoEnabled,
    crosstalk,
    setCrosstalk,
    volume,
    setVolume,
    setSettingsSoundPreview,
    effectiveMono,
    effectiveCrosstalk,
    effectiveVolume,
  };
}
