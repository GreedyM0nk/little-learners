import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '@/app/AppContext';
import { registerBuiltInModules } from '@/core/modules/registerBuiltIns';
import { moduleRegistry } from '@/core/modules/registry';
import { LearnPage } from './LearnPage';

function renderLearn() {
  return render(
    <AppProvider>
      <MemoryRouter>
        <LearnPage />
      </MemoryRouter>
    </AppProvider>
  );
}

describe('LearnPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    moduleRegistry.clear();
    registerBuiltInModules();
  });

  it('displays all 10 learning modules grouped cleanly and excludes stories', () => {
    renderLearn();
    expect(screen.getByTestId('learn-hub')).toBeInTheDocument();
    for (const id of [
      'alphabet',
      'numbers',
      'calculator',
      'colors',
      'shapes',
      'animals',
      'fruits',
      'vegetables',
      'vehicles',
      'objects',
    ]) {
      expect(screen.getByTestId(`learn-module-${id}`)).toBeInTheDocument();
    }
    expect(screen.queryByTestId('learn-module-stories')).not.toBeInTheDocument();
  });

  it('hides disabled modules from the Learn hub', () => {
    window.localStorage.setItem(
      'little-learners:preferences',
      JSON.stringify({ enabledModules: { colors: false, vehicles: false } })
    );
    renderLearn();
    expect(screen.queryByTestId('learn-module-colors')).not.toBeInTheDocument();
    expect(screen.queryByTestId('learn-module-vehicles')).not.toBeInTheDocument();
    expect(screen.getByTestId('learn-module-alphabet')).toBeInTheDocument();
  });
});
