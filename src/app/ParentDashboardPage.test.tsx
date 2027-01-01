import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '@/app/AppContext';
import { registerBuiltInModules } from '@/core/modules/registerBuiltIns';
import { moduleRegistry } from '@/core/modules/registry';
import { progressTracker } from '@/core/progress/types';
import { ParentDashboardPage } from './ParentDashboardPage';

function renderDashboard() {
  return render(
    <AppProvider>
      <MemoryRouter>
        <ParentDashboardPage />
      </MemoryRouter>
    </AppProvider>
  );
}

describe('ParentDashboardPage & Adult Gate', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    moduleRegistry.clear();
    registerBuiltInModules();
    await progressTracker.clear();
  });

  it('blocks access with accessible alert on wrong answer, aggregates progress, locks, and double-confirms reset', async () => {
    await progressTracker.recordEvent({
      moduleId: 'fruits',
      languageCode: 'en',
      type: 'module_opened',
    });
    await progressTracker.recordEvent({
      moduleId: 'fruits',
      languageCode: 'en',
      type: 'item_viewed',
      itemId: 'apple',
    });
    await progressTracker.recordEvent({
      moduleId: 'fruits',
      languageCode: 'hi',
      type: 'module_opened',
    });
    await progressTracker.recordEvent({
      moduleId: 'fruits',
      languageCode: 'hi',
      type: 'activity_completed',
      itemId: 'quiz:apple',
      metadata: { score: 3 },
    });
    await progressTracker.recordEvent({
      moduleId: 'fruits',
      languageCode: 'en',
      type: 'activity_completed',
      itemId: 'quiz:banana',
      metadata: { score: 2 },
    });

    renderDashboard();
    expect(screen.getByTestId('parent-gate')).toBeInTheDocument();

    // Parse "What is A + B?" dynamically
    const prompt = screen.getByTestId('parent-gate-question').textContent ?? '';
    const match = prompt.match(/(\d+)\s*\+\s*(\d+)/);
    expect(match).not.toBeNull();
    const answer = Number(match![1]) + Number(match![2]);

    // Wrong answer keeps gate locked with accessible alert and aria-invalid
    fireEvent.change(screen.getByTestId('parent-gate-input'), { target: { value: String(answer + 1) } });
    fireEvent.click(screen.getByTestId('parent-gate-submit'));
    const errorEl = screen.getByTestId('parent-gate-error');
    expect(errorEl).toHaveAttribute('role', 'alert');
    expect(screen.getByTestId('parent-gate-input')).toHaveAttribute('aria-invalid', 'true');

    // Correct answer unlocks dashboard
    fireEvent.change(screen.getByTestId('parent-gate-input'), { target: { value: String(answer) } });
    fireEvent.click(screen.getByTestId('parent-gate-submit'));

    await waitFor(() => {
      expect(screen.getByTestId('parent-dashboard')).toBeInTheDocument();
      expect(screen.getByTestId('dash-sessions')).toHaveTextContent('2');
      expect(screen.getByTestId('dash-completed')).toHaveTextContent('2');
      expect(screen.getByTestId('dash-vocab')).toHaveTextContent('1');
      // Aggregated fruits module card combines both languages: 2 sessions, 1 explored, best score 3
      expect(screen.getByTestId('dash-module-fruits')).toHaveTextContent('Sessions: 2');
      expect(screen.getByTestId('dash-module-fruits')).toHaveTextContent('Best score: 3');
    });

    // Double-click confirmation required to reset progress
    fireEvent.click(screen.getByTestId('dash-reset-btn'));
    expect(screen.getByTestId('dash-vocab')).toHaveTextContent('1');
    fireEvent.click(screen.getByTestId('dash-reset-btn'));
    await waitFor(() => {
      expect(screen.getByTestId('dash-vocab')).toHaveTextContent('0');
    });

    // Explicit Lock re-engages gate
    fireEvent.click(screen.getByTestId('parent-lock-btn'));
    expect(screen.getByTestId('parent-gate')).toBeInTheDocument();
  });
});
