import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '@/app/AppContext';
import { ShapesPage } from './ShapesPage';
import { audioService } from '@/core/audio/audioService';

function renderShapes() {
  return render(
    <AppProvider>
      <MemoryRouter>
        <ShapesPage />
      </MemoryRouter>
    </AppProvider>
  );
}

describe('ShapesPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it('displays all 8 shapes in explore mode and speaks on tap', () => {
    const playRefSpy = vi.spyOn(audioService, 'playReference');
    renderShapes();

    expect(screen.getAllByRole('listitem')).toHaveLength(8);
    fireEvent.click(screen.getByTestId('shape-card-triangle'));
    expect(playRefSpy).toHaveBeenCalled();
    expect(screen.getByTestId('shape-detail-card')).toHaveTextContent(/Triangle/i);
    expect(screen.getByTestId('shape-detail-card')).toHaveTextContent(/Pizza slice/i);
  });

  it('runs shape recognition quiz with difficulty levels and gentle retry', () => {
    window.localStorage.setItem(
      'little-learners:preferences',
      JSON.stringify({ quizDifficulty: 'advanced' })
    );
    renderShapes();
    fireEvent.click(screen.getByTestId('shapes-mode-quiz'));

    expect(screen.getAllByTestId(/^shape-option-/)).toHaveLength(4);

    const wrong = screen
      .getAllByTestId(/^shape-option-/)
      .find((el) => el.getAttribute('data-correct') === 'false')!;
    fireEvent.click(wrong);
    expect(screen.getByTestId('shapes-feedback')).toHaveTextContent(/Good try/i);

    const right = screen
      .getAllByTestId(/^shape-option-/)
      .find((el) => el.getAttribute('data-correct') === 'true')!;
    fireEvent.click(right);
    expect(screen.getByTestId('shapes-feedback')).toHaveTextContent(/Yay/i);
  });

  it('supports shape matching mode', () => {
    renderShapes();
    fireEvent.click(screen.getByTestId('shapes-mode-match'));
    expect(screen.getByTestId('shapes-match')).toBeInTheDocument();

    const right = screen
      .getAllByTestId(/^shape-option-/)
      .find((el) => el.getAttribute('data-correct') === 'true')!;
    fireEvent.click(right);
    expect(screen.getByTestId('shapes-feedback')).toHaveTextContent(/Yay/i);
  });
});
