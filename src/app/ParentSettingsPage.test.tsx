import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '@/app/AppContext';
import { ParentSettingsPage } from './ParentSettingsPage';
import { registerBuiltInModules } from '@/core/modules/registerBuiltIns';
import { moduleRegistry } from '@/core/modules/registry';
import { isModuleEnabled, loadPreferences } from '@/core/storage/preferences';

function renderSettings() {
  return render(
    <AppProvider>
      <MemoryRouter>
        <ParentSettingsPage />
      </MemoryRouter>
    </AppProvider>
  );
}

function unlockParentGate() {
  const prompt = screen.getByTestId('parent-gate-question').textContent ?? '';
  const match = prompt.match(/(\d+)\s*\+\s*(\d+)/);
  expect(match).not.toBeNull();
  const answer = Number(match![1]) + Number(match![2]);
  fireEvent.change(screen.getByTestId('parent-gate-input'), { target: { value: String(answer) } });
  fireEvent.click(screen.getByTestId('parent-gate-submit'));
}

describe('ParentSettingsPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    moduleRegistry.clear();
    registerBuiltInModules();
    document.documentElement.removeAttribute('data-reduced-motion');
  });

  it('requires ParentGate unlock before exposing settings and can re-lock', () => {
    renderSettings();
    expect(screen.getByTestId('parent-gate')).toBeInTheDocument();
    expect(screen.queryByTestId('reset-settings')).not.toBeInTheDocument();

    unlockParentGate();
    expect(screen.getByTestId('reset-settings')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('settings-lock-btn'));
    expect(screen.getByTestId('parent-gate')).toBeInTheDocument();
  });

  it('persists audio, difficulty, visual mode, counting object, module toggles, and reduced motion', () => {
    renderSettings();
    unlockParentGate();

    fireEvent.change(screen.getByTestId('speech-volume'), { target: { value: '60' } });
    fireEvent.change(screen.getByTestId('sfx-volume'), { target: { value: '40' } });
    fireEvent.click(screen.getByTestId('quiz-difficulty-advanced'));
    fireEvent.click(screen.getByTestId('toggle-auto-advance'));
    fireEvent.click(screen.getByTestId('toggle-auto-pronounce'));
    fireEvent.click(screen.getByTestId('toggle-visual-counting'));
    fireEvent.click(screen.getByTestId('toggle-reduced-motion'));
    fireEvent.click(screen.getByTestId('settings-counting-duck'));
    fireEvent.click(screen.getByTestId('toggle-module-colors'));

    const saved = loadPreferences();
    expect(saved.speechVolume).toBeCloseTo(0.6, 2);
    expect(saved.sfxVolume).toBeCloseTo(0.4, 2);
    expect(saved.quizDifficulty).toBe('advanced');
    expect(saved.autoAdvance).toBe(true);
    expect(saved.autoPronounce).toBe(false);
    expect(saved.visualCountingMode).toBe(false);
    expect(saved.reducedMotion).toBe(true);
    expect(saved.countingObjectId).toBe('duck');
    expect(isModuleEnabled(saved, 'colors')).toBe(false);
    expect(isModuleEnabled(saved, 'shapes')).toBe(true);
    expect(document.documentElement.getAttribute('data-reduced-motion')).toBe('true');
  });

  it('requires double-tap confirmation to reset settings back to defaults cleanly', () => {
    renderSettings();
    unlockParentGate();
    fireEvent.click(screen.getByTestId('toggle-reduced-motion'));
    fireEvent.click(screen.getByTestId('toggle-module-shapes'));
    expect(loadPreferences().reducedMotion).toBe(true);
    expect(isModuleEnabled(loadPreferences(), 'shapes')).toBe(false);

    // First tap arms confirmation without resetting
    fireEvent.click(screen.getByTestId('reset-settings'));
    expect(loadPreferences().reducedMotion).toBe(true);
    expect(screen.getByTestId('reset-settings')).toHaveTextContent(/Tap Again/i);

    // Second tap resets defaults
    fireEvent.click(screen.getByTestId('reset-settings'));
    expect(loadPreferences().reducedMotion).toBe(false);
    expect(isModuleEnabled(loadPreferences(), 'shapes')).toBe(true);
    expect(document.documentElement.getAttribute('data-reduced-motion')).toBeNull();
  });
});
