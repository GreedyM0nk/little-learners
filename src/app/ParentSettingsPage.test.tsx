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

describe('ParentSettingsPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    moduleRegistry.clear();
    registerBuiltInModules();
    document.documentElement.removeAttribute('data-reduced-motion');
  });

  it('persists audio, difficulty, visual mode, counting object, module toggles, and reduced motion', () => {
    renderSettings();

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

  it('resets settings back to defaults cleanly', () => {
    renderSettings();
    fireEvent.click(screen.getByTestId('toggle-reduced-motion'));
    fireEvent.click(screen.getByTestId('toggle-module-shapes'));
    expect(loadPreferences().reducedMotion).toBe(true);
    expect(isModuleEnabled(loadPreferences(), 'shapes')).toBe(false);

    fireEvent.click(screen.getByTestId('reset-settings'));
    expect(loadPreferences().reducedMotion).toBe(false);
    expect(isModuleEnabled(loadPreferences(), 'shapes')).toBe(true);
    expect(document.documentElement.getAttribute('data-reduced-motion')).toBeNull();
  });
});
