import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Grid2X2, RectangleHorizontal } from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { audioService } from '@/core/audio/audioService';
import { progressTracker } from '@/core/progress/types';
import { AlphabetGrid } from './components/AlphabetGrid';
import { LetterFlashcard } from './components/LetterFlashcard';

type AlphabetMode = 'grid' | 'card';

export function AlphabetPage() {
  const { t } = useTranslation();
  const { activeLanguage, preferences } = useApp();
  const letters = activeLanguage.alphabet.letters;
  const script = activeLanguage.script;

  const [mode, setMode] = useState<AlphabetMode>('grid');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [celebrateKey, setCelebrateKey] = useState(0);

  // Guard index when switching to a language pack with a different script length.
  const safeIndex = letters.length > 0 ? Math.min(selectedIndex, letters.length - 1) : 0;
  const currentLetter = letters[safeIndex];

  useEffect(() => {
    setSelectedIndex(0);
  }, [activeLanguage.code]);

  const speakLetter = useCallback(
    (entry = currentLetter) => {
      if (!entry) return;
      setCelebrateKey((k) => k + 1);
      audioService.playSfx('pop');
      void audioService.playReference(entry.audio.letter, activeLanguage.locale);
      void progressTracker.recordEvent({
        moduleId: 'alphabet',
        languageCode: activeLanguage.code,
        type: 'audio_played',
        itemId: `${entry.id}:letter`,
      });
    },
    [activeLanguage.code, activeLanguage.locale, currentLetter]
  );

  const speakWord = useCallback(
    (entry = currentLetter) => {
      if (!entry) return;
      setCelebrateKey((k) => k + 1);
      audioService.playSfx('tap');
      void audioService.playReference(entry.audio.word, activeLanguage.locale);
      void progressTracker.recordEvent({
        moduleId: 'alphabet',
        languageCode: activeLanguage.code,
        type: 'audio_played',
        itemId: `${entry.id}:word`,
      });
    },
    [activeLanguage.code, activeLanguage.locale, currentLetter]
  );

  const speakPhonic = useCallback(
    (entry = currentLetter) => {
      if (!entry) return;
      setCelebrateKey((k) => k + 1);
      audioService.playSfx('chime');
      void audioService.playReference(entry.audio.phonic, activeLanguage.locale);
      void progressTracker.recordEvent({
        moduleId: 'alphabet',
        languageCode: activeLanguage.code,
        type: 'audio_played',
        itemId: `${entry.id}:phonic`,
      });
    },
    [activeLanguage.code, activeLanguage.locale, currentLetter]
  );

  const speakAll = useCallback(
    (entry = currentLetter) => {
      if (!entry) return;
      setCelebrateKey((k) => k + 1);
      audioService.playSfx('success');
      void audioService.playSequence(
        [entry.audio.letter, entry.audio.phonic, entry.audio.word],
        activeLanguage.locale
      );
    },
    [activeLanguage.locale, currentLetter]
  );

  const handleSelectTile = (idx: number) => {
    setSelectedIndex(idx);
    setMode('card');
    const chosen = letters[idx];
    if (chosen) {
      audioService.playSfx('flip');
      void audioService.playReference(chosen.audio.word, activeLanguage.locale);
      void progressTracker.recordEvent({
        moduleId: 'alphabet',
        languageCode: activeLanguage.code,
        type: 'item_viewed',
        itemId: chosen.id,
      });
    }
  };

  const handlePrev = useCallback(() => {
    if (letters.length === 0) return;
    const nextIdx = (safeIndex - 1 + letters.length) % letters.length;
    setSelectedIndex(nextIdx);
    audioService.playSfx('flip');
    void audioService.playReference(letters[nextIdx].audio.letter, activeLanguage.locale);
  }, [activeLanguage.locale, letters, safeIndex]);

  const handleNext = useCallback(() => {
    if (letters.length === 0) return;
    const nextIdx = (safeIndex + 1) % letters.length;
    setSelectedIndex(nextIdx);
    audioService.playSfx('flip');
    void audioService.playReference(letters[nextIdx].audio.letter, activeLanguage.locale);
  }, [activeLanguage.locale, letters, safeIndex]);

  useEffect(() => {
    if (mode !== 'card') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        if (script.direction === 'rtl') handlePrev();
        else handleNext();
      } else if (e.key === 'ArrowLeft') {
        if (script.direction === 'rtl') handleNext();
        else handlePrev();
      } else if (e.key === 'Escape') {
        setMode('grid');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, mode, script.direction]);

  if (!currentLetter) {
    return null;
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--ll-ink)] sm:text-4xl">
            {t('modules.alphabet.title')}
          </h1>
          <p className="text-sm font-bold text-[var(--ll-ink-muted)]">
            {script.scriptName} · {t('alphabet.letterCount', { count: letters.length })}
          </p>
        </div>

        {/* Mode toggle */}
        <div
          className="inline-flex rounded-2xl border-2 border-[var(--ll-border)] bg-[var(--ll-surface)] p-1"
          role="group"
          aria-label="Alphabet view mode"
        >
          <button
            type="button"
            onClick={() => {
              audioService.playSfx('tap');
              setMode('grid');
            }}
            aria-pressed={mode === 'grid'}
            data-testid="mode-grid"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 py-2 font-display text-sm font-bold cursor-pointer transition-colors"
            style={{
              backgroundColor: mode === 'grid' ? 'var(--ll-primary)' : 'transparent',
              color: mode === 'grid' ? '#ffffff' : 'var(--ll-ink-muted)',
            }}
          >
            <Grid2X2 className="h-4 w-4" aria-hidden="true" />
            {t('alphabet.gridMode')}
          </button>
          <button
            type="button"
            onClick={() => {
              audioService.playSfx('tap');
              setMode('card');
            }}
            aria-pressed={mode === 'card'}
            data-testid="mode-card"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 py-2 font-display text-sm font-bold cursor-pointer transition-colors"
            style={{
              backgroundColor: mode === 'card' ? 'var(--ll-primary)' : 'transparent',
              color: mode === 'card' ? '#ffffff' : 'var(--ll-ink-muted)',
            }}
          >
            <RectangleHorizontal className="h-4 w-4" aria-hidden="true" />
            {t('alphabet.cardMode')}
          </button>
        </div>
      </div>

      {mode === 'grid' ? (
        <AlphabetGrid
          letters={letters}
          script={script}
          selectedIndex={safeIndex}
          showBothCases={preferences.showBothCases}
          onSelect={handleSelectTile}
        />
      ) : (
        <LetterFlashcard
          letter={currentLetter}
          script={script}
          index={safeIndex}
          total={letters.length}
          showBothCases={preferences.showBothCases}
          celebrateKey={celebrateKey}
          onPrev={handlePrev}
          onNext={handleNext}
          onPlayLetter={() => speakLetter()}
          onPlayWord={() => speakWord()}
          onPlayPhonic={() => speakPhonic()}
          onPlayAll={() => speakAll()}
        />
      )}
    </div>
  );
}
