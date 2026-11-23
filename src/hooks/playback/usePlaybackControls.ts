import { useEffect, useMemo } from 'react';
import { useSequencer, type SequencerState } from '../sequencer/useSequencer.ts';
import type { Song } from '../../synth/SoundDriver.ts';
import { PATTERN_LENGTH } from '../../constants/music.ts';
import { DEFAULT_SONG_FRAME } from '../../constants/song.ts';
import { mapSongLineToPlaylistEntries } from '../../types/playlist.ts';

interface UsePlaybackControlsArgs {
  currentSong: Song;
  audioContext: AudioContext | null;
}

interface UsePlaybackControlsResult {
  sequencerState: SequencerState;
  sequencerError: string;
  setSequencerError: (value: string) => void;
  stop: () => void;
  setCallback: (callback: (state: SequencerState) => void) => void;
  setPosition: (pattern: number, line: number, tick?: number) => void;
  startPatternLoop: (initialPattern?: number, initialLine?: number) => void;
  startSong: (initialPattern?: number, initialLine?: number) => void;
  setPatternLoopMode: (patternLoop: boolean) => void;
}

export function usePlaybackControls({
  currentSong,
  audioContext,
}: UsePlaybackControlsArgs): UsePlaybackControlsResult {
  const {
    sequencerState,
    sequencerError,
    setSequencerError,
    stop,
    setCallback,
    setPosition,
    updateSpeed,
    startPatternLoop,
    startSong,
    updatePatternLength,
    updateFrameRate,
    updateSongLoop,
    setPatternLoopMode,
  } = useSequencer(
    currentSong.length || PATTERN_LENGTH,
    currentSong.frame ?? DEFAULT_SONG_FRAME,
    audioContext,
  );
  const playlistEntries = useMemo(
    () => mapSongLineToPlaylistEntries(currentSong.line),
    [currentSong.line],
  );

  useEffect(() => {
    updateSpeed(currentSong.speed);
  }, [currentSong.speed, updateSpeed]);

  useEffect(() => {
    updatePatternLength(currentSong.length || PATTERN_LENGTH);
  }, [currentSong.length, updatePatternLength]);

  useEffect(() => {
    updateFrameRate(currentSong.frame ?? DEFAULT_SONG_FRAME);
  }, [currentSong.frame, updateFrameRate]);

  useEffect(() => {
    const playlistLength = playlistEntries.length;
    updateSongLoop(playlistLength, currentSong.loop as number | null | undefined);
  }, [playlistEntries.length, currentSong.loop, updateSongLoop]);

  return {
    sequencerState,
    sequencerError,
    setSequencerError,
    stop,
    setCallback,
    setPosition,
    startPatternLoop,
    startSong,
    setPatternLoopMode,
  };
}
