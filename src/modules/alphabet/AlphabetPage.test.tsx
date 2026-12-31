import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '@/app/AppContext';
import { registerBuiltInModules } from '@/core/modules/registerBuiltIns';
import { moduleRegistry } from '@/core/modules/registry';
import { AlphabetPage } from './AlphabetPage';
import { languageRegistry } from '@/languages/registry';
import { englishLanguagePack } from '@/languages/packs/en';
import type { LanguagePack } from '@/languages/types';

function renderAlphabet() {
  return render(
    <AppProvider>
      <MemoryRouter>
        <AlphabetPage />
      </MemoryRouter>
    </AppProvider>
  );
}

describe('AlphabetPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    moduleRegistry.clear();
    registerBuiltInModules();
    languageRegistry.clear();
    languageRegistry.register(englishLanguagePack, { isDefault: true });
  });

  it('renders all 26 letters in grid mode and switches to flashcard mode', () => {
    renderAlphabet();
    const tiles = screen.getAllByRole('listitem');
    expect(tiles).toHaveLength(26);

    fireEvent.click(screen.getByTestId('letter-tile-a'));
    expect(screen.getByTestId('flashcard-primary')).toHaveTextContent('A');
    expect(screen.getByTestId('flashcard-secondary')).toHaveTextContent('a');
    expect(screen.getByTestId('flashcard-word')).toHaveTextContent('Apple');
    expect(screen.getByTestId('flashcard-counter')).toHaveTextContent('1 / 26');

    fireEvent.click(screen.getByTestId('btn-next-letter'));
    expect(screen.getByTestId('flashcard-primary')).toHaveTextContent('B');
    expect(screen.getByTestId('flashcard-word')).toHaveTextContent('Bear');

    fireEvent.click(screen.getByTestId('btn-prev-letter'));
    expect(screen.getByTestId('flashcard-primary')).toHaveTextContent('A');
  });

  it('renders non-cased RTL language packs cleanly without secondary lowercase glyph', () => {
    const customPack: LanguagePack = {
      ...englishLanguagePack,
      code: 'rtl-test',
      nativeName: 'RTL Test',
      script: { direction: 'rtl', hasCase: false, scriptName: 'Test RTL' },
      alphabet: {
        letters: [
          {
            ...englishLanguagePack.alphabet.letters[0],
            id: 'g1',
            displayPrimary: 'ا',
            displaySecondary: undefined,
            word: 'أسد',
          },
          {
            ...englishLanguagePack.alphabet.letters[1],
            id: 'g2',
            displayPrimary: 'ب',
            displaySecondary: undefined,
            word: 'بطة',
          },
        ],
      },
    };
    languageRegistry.register(customPack);
    window.localStorage.setItem(
      'little-learners:preferences',
      JSON.stringify({ language: 'rtl-test', showBothCases: true })
    );

    renderAlphabet();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    fireEvent.click(screen.getByTestId('letter-tile-g1'));
    expect(screen.getByTestId('flashcard-primary')).toHaveTextContent('ا');
    expect(screen.queryByTestId('flashcard-secondary')).not.toBeInTheDocument();
  });
});
