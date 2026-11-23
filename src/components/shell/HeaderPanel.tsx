import React, { useRef, useEffect, useState } from 'react';
import LogoDark from '../../assets/svg/logo-dark.svg';
import LogoLight from '../../assets/svg/logo-light.svg';

const OCTAVE_FLASH_MS = 600;

interface HeaderPanelProps {
  isDarkMode: boolean;
  onToggleTheme: () => void;
  title: string;
  currentOctave: number;
  onOctaveChange: (octave: number) => void;
  onShowAbout: () => void;
  hasDownloads: boolean;
  onShowDownloads: () => void;
  onToggleCommandPanelMobile: () => void;
  onShowSettings: () => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
}

export const HeaderPanel: React.FC<HeaderPanelProps> = ({
  isDarkMode,
  onToggleTheme,
  title,
  currentOctave,
  onOctaveChange,
  onShowAbout,
  hasDownloads,
  onShowDownloads,
  onToggleCommandPanelMobile,
  onShowSettings,
  volume,
  onVolumeChange,
}) => {
  const [flashOctave, setFlashOctave] = useState<number | null>(null);
  const lastOctaveRef = useRef(currentOctave);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleTitleClick = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const flashOctaveButton = (octave: number) => {
    setFlashOctave(octave);
    if (flashTimerRef.current !== null) {
      clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = setTimeout(() => setFlashOctave(null), OCTAVE_FLASH_MS);
  };

  useEffect(() => {
    // A previous-value ref, not a mount flag: a StrictMode remount sees the same
    // value and stays dark, while a real change flashes the selected button.
    if (lastOctaveRef.current !== currentOctave) {
      lastOctaveRef.current = currentOctave;
      flashOctaveButton(currentOctave);
    }
    return () => {
      if (flashTimerRef.current !== null) {
        clearTimeout(flashTimerRef.current);
      }
    };
  }, [currentOctave]);

  return (
    <>
      <header className="header-panel">
        <div className="header-left">
          <div
            className="logo"
            role="button"
            tabIndex={0}
            aria-label="About DOSOUND Tracker"
            onClick={onShowAbout}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onShowAbout();
              }
            }}
            title="About DOSOUND Tracker"
          >
            <img
              src={isDarkMode ? LogoDark : LogoLight}
              alt="DOSOUND Tracker logo"
              className="logo-image"
            />
          </div>
          <h1 className="application-name" onClick={handleTitleClick}>
            DOSOUND Tracker
          </h1>
          <div className="header-volume">
            <input
              type="range"
              className="header-volume-slider"
              min={0}
              max={100}
              step={1}
              value={volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Volume"
              title="Volume"
              tabIndex={-1}
            />
          </div>
        </div>

        <div className="header-center">
          <span className="song-title">{title}</span>
        </div>

        <div className="header-right">
          {hasDownloads && (
            <button
              className="theme-toggle download-toggle"
              onClick={onShowDownloads}
              title="Show available downloads"
              aria-label="Show available downloads"
            >
              <span className="theme-toggle-glyph">⏬</span>
            </button>
          )}
          <div className="octave-selection" role="group" aria-label="Octave selection">
            {Array.from({ length: 8 }, (_, i) => (
              <button
                key={i}
                className={`octave-button ${currentOctave === i ? 'active' : ''} ${flashOctave === i ? 'flash' : ''}`}
                aria-label={`Octave ${i}`}
                aria-pressed={currentOctave === i}
                onClick={() => {
                  flashOctaveButton(i);
                  onOctaveChange(i);
                }}
              >
                {i}
              </button>
            ))}
          </div>

          <button
            className="theme-toggle"
            onClick={onToggleTheme}
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <span className="theme-toggle-glyph">{isDarkMode ? '☀️' : '🌑'}</span>
          </button>
          <button
            className="theme-toggle"
            onClick={onShowSettings}
            title="Settings"
            aria-label="Settings"
          >
            <span className="theme-toggle-glyph">⚙️</span>
          </button>
        </div>
      </header>

      <div
        className="header-panel-song-mobile"
        role="button"
        tabIndex={0}
        aria-label="Toggle command panel"
        onClick={onToggleCommandPanelMobile}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onToggleCommandPanelMobile();
          }
        }}
      >
        <span className="song-title">{title}</span>
      </div>
    </>
  );
};
