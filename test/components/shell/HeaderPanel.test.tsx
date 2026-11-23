import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup, act } from '@testing-library/react';
import { HeaderPanel } from '../../../src/components/shell/HeaderPanel.tsx';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

type PanelProps = Parameters<typeof HeaderPanel>[0];

const headerElement = (overrides: Partial<PanelProps> = {}) => (
  <HeaderPanel
    isDarkMode
    onToggleTheme={vi.fn()}
    title="song"
    currentOctave={4}
    onOctaveChange={vi.fn()}
    onShowAbout={vi.fn()}
    hasDownloads={false}
    onShowDownloads={vi.fn()}
    onToggleCommandPanelMobile={vi.fn()}
    onShowSettings={vi.fn()}
    volume={100}
    onVolumeChange={vi.fn()}
    {...overrides}
  />
);

const renderHeader = (overrides: Partial<PanelProps> = {}) => render(headerElement(overrides));

const getOctaveSelection = (container: HTMLElement) =>
  container.querySelector('.octave-selection') as HTMLElement;

const getOctaveButtons = (container: HTMLElement) =>
  getOctaveSelection(container).querySelectorAll('.octave-button');

describe('HeaderPanel octave row', () => {
  it('renders eight buttons with the current octave marked', () => {
    const { container } = renderHeader();
    const buttons = getOctaveButtons(container);
    try {
      expect(buttons).toHaveLength(8);
      expect(buttons[4].classList.contains('active')).toBe(true);
      expect(buttons[4].getAttribute('aria-pressed')).toBe('true');
      expect(buttons[3].classList.contains('active')).toBe(false);
    } catch (error) {
      console.log('octave buttons mismatch');
      throw error;
    }
  });

  it('keeps the row passive: no tabIndex and no section state', () => {
    const { container } = renderHeader();
    const selection = getOctaveSelection(container);
    try {
      expect(selection.getAttribute('tabindex')).toBeNull();
      expect(selection.classList.contains('active')).toBe(false);
    } catch (error) {
      console.log('octave row state mismatch');
      throw error;
    }
  });

  it('reports a click and flashes the selected button briefly', () => {
    vi.useFakeTimers();
    const onOctaveChange = vi.fn();
    const { container } = renderHeader({ onOctaveChange });
    const buttons = getOctaveButtons(container);
    fireEvent.click(buttons[5]);
    try {
      expect(onOctaveChange).toHaveBeenCalledWith(5);
      expect(buttons[5].classList.contains('flash')).toBe(true);
    } catch (error) {
      console.log('octave click mismatch');
      throw error;
    }
    act(() => {
      vi.advanceTimersByTime(700);
    });
    try {
      expect(buttons[5].classList.contains('flash')).toBe(false);
    } catch (error) {
      console.log('octave flash did not clear');
      throw error;
    }
  });

  it('flashes even when the clicked octave is already current', () => {
    vi.useFakeTimers();
    const onOctaveChange = vi.fn();
    const { container } = renderHeader({ onOctaveChange });
    const buttons = getOctaveButtons(container);
    fireEvent.click(buttons[4]);
    try {
      expect(onOctaveChange).toHaveBeenCalledWith(4);
      expect(buttons[4].classList.contains('flash')).toBe(true);
    } catch (error) {
      console.log('octave reselect flash mismatch');
      throw error;
    }
  });

  it('flashes the new current button when the octave changes from another source', () => {
    const { container, rerender } = renderHeader();
    rerender(headerElement({ currentOctave: 6 }));
    const buttons = getOctaveButtons(container);
    try {
      expect(buttons[6].classList.contains('flash')).toBe(true);
      expect(buttons[6].classList.contains('active')).toBe(true);
    } catch (error) {
      console.log('octave change flash mismatch');
      throw error;
    }
  });

  it('places the volume slider in the left cluster and reports changes', () => {
    const onVolumeChange = vi.fn();
    const { container } = renderHeader({ volume: 42, onVolumeChange });
    const slider = container.querySelector(
      '.header-volume input[type="range"]',
    ) as HTMLInputElement;
    try {
      expect(slider.value).toBe('42');
      const octave = getOctaveSelection(container);
      const volume = slider.closest('.header-volume') as HTMLElement;
      expect(volume.closest('.header-left')).toBeTruthy();
      expect(
        volume.compareDocumentPosition(octave) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      fireEvent.change(slider, { target: { value: '77' } });
      expect(onVolumeChange).toHaveBeenCalledWith(77);
    } catch (error) {
      console.log('volume slider mismatch');
      throw error;
    }
  });
});
