import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '@/app/AppContext';
import { StoriesPage } from './StoriesPage';
import { audioService } from '@/core/audio/audioService';

function renderStories() {
  return render(
    <AppProvider>
      <MemoryRouter>
        <StoriesPage />
      </MemoryRouter>
    </AppProvider>
  );
}

describe('StoriesPage (Interactive Picture Stories)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it('lists all 3 original stories and reads through a full story with audio controls', async () => {
    const playRefSpy = vi.spyOn(audioService, 'playReference');
    renderStories();

    await waitFor(() => {
      expect(screen.getAllByRole('listitem')).toHaveLength(3);
    });
    fireEvent.click(screen.getByTestId('story-card-sunny-garden'));

    expect(screen.getByTestId('story-reader')).toBeInTheDocument();
    expect(screen.getByTestId('story-page-counter')).toHaveTextContent('Page 1 of 4');

    // Toggle narration mode Auto <-> Manual
    fireEvent.click(screen.getByTestId('story-toggle-narration-mode'));
    expect(screen.getByTestId('story-toggle-narration-mode')).toHaveAttribute('aria-pressed', 'false');

    // Tap vocabulary chip & Read Aloud
    fireEvent.click(screen.getByTestId('story-vocab-duck'));
    fireEvent.click(screen.getByTestId('story-btn-replay'));
    expect(playRefSpy).toHaveBeenCalled();

    // Advance to last page and finish
    fireEvent.click(screen.getByTestId('story-btn-next'));
    expect(screen.getByTestId('story-page-counter')).toHaveTextContent('Page 2 of 4');
    fireEvent.click(screen.getByTestId('story-btn-prev'));
    expect(screen.getByTestId('story-page-counter')).toHaveTextContent('Page 1 of 4');

    fireEvent.click(screen.getByTestId('story-btn-next'));
    fireEvent.click(screen.getByTestId('story-btn-next'));
    fireEvent.click(screen.getByTestId('story-btn-next'));
    expect(screen.getByTestId('story-page-counter')).toHaveTextContent('Page 4 of 4');

    fireEvent.click(screen.getByTestId('story-btn-next'));
    expect(screen.getByTestId('story-complete-card')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('story-back-library'));
    expect(screen.getByTestId('story-done-sunny-garden')).toBeInTheDocument();
  });
});
