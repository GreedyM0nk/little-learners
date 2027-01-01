import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Gamepad2, Grid2X2, RectangleHorizontal } from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { audioService } from '@/core/audio/audioService';
import { progressTracker } from '@/core/progress/types';
import { formatNumberForLanguage } from '@/languages/formatters';
import type { LetterGroup } from '@/languages/types';
import { AlphabetGrid } from './components/AlphabetGrid';
import { LetterFlashcard } from './components/LetterFlashcard';
import { LetterQuizGame } from './components/LetterQuizGame';

type AlphabetMode = 'grid' | 'card' | 'quiz';

export function AlphabetPage() {
  const { t } = useTranslation();
  const { activeLanguage, preferences, updatePreferences } = useApp();
  const allLetters = activeLanguage.alphabet.letters;
  const script = activeLanguage.script;

  const [mode, setMode] = useState<AlphabetMode>('grid');
  const [selectedGroup, setSelectedGroup] = useState<'all' | LetterGroup>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [autoAdvancePaused, setAutoAdvancePaused] = useState(false);

  const availableGroups = useMemo(() => {
    const groups = new Set<LetterGroup>();
    for (const entry of allLetters) {
      if (entry.group) groups.add(entry.group);
    }
    return Array.from(groups);
  }, [allLetters]);

  const letters = useMemo(
    () =>
      selectedGroup === 'all' || availableGroups.length < 2
        ? allLetters
        : allLetters.filter((l) => l.group === selectedGroup),
    [allLetters, availableGroups.length, selectedGroup]
  );

  // Guard index when switching to a language pack with a different script length.
  const safeIndex = letters.length > 0 ? Math.min(selectedIndex, letters.length - 1) : 0;
  const currentLetter = letters[safeIndex];

  useEffect(() => {
    setSelectedIndex(0);
    setSelectedGroup('all');
  }, [activeLanguage.code]);

  const speakLetter = useCallback(
    (entry = currentLetter) => {
      if (!entry) return;
      setCelebrateKey((k) => k + 1);
      void audioService.playLetter(entry.audio.letter, activeLanguage.locale);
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
      void audioService.playWord(entry.audio.word, activeLanguage.locale);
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
      void audioService.playPhonic(entry.audio.phonic, activeLanguage.locale);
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
      audioService.playSuccess();
      void audioService.playSequence(
        [entry.audio.letter, entry.audio.phonic, entry.audio.word],
        activeLanguage.locale
      );
    },
    [activeLanguage.locale, currentLetter]
  );

  const handleSelectTile = (idx: number) => {
    setSelectedIndex(idx);
    setAutoAdvancePaused(false);
    setMode('card');
    const chosen = letters[idx];
    if (chosen) {
      audioService.playSfx('flip');
      if (preferences.autoPronounce) {
        void audioService.playReference(chosen.audio.word, activeLanguage.locale);
      }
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
    if (preferences.autoPronounce) {
      void audioService.playReference(letters[nextIdx].audio.letter, activeLanguage.locale);
    }
  }, [activeLanguage.locale, letters, preferences.autoPronounce, safeIndex]);

  const handleNext = useCallback(() => {
    if (letters.length === 0) return;
    const nextIdx = (safeIndex + 1) % letters.length;
    setSelectedIndex(nextIdx);
    audioService.playSfx('flip');
    if (preferences.autoPronounce) {
      void audioService.playReference(letters[nextIdx].audio.letter, activeLanguage.locale);
    }
  }, [activeLanguage.locale, letters, preferences.autoPronounce, safeIndex]);

  // Optional parent-controlled automatic flashcard progression.
  useEffect(() => {
    if (mode !== 'card' || !preferences.autoAdvance || autoAdvancePaused || letters.length <= 1) {
      return;
    }
    const timer = window.setTimeout(() => {
      handleNext();
    }, preferences.autoAdvanceDelayMs);
    return () => window.clearTimeout(timer);
  }, [autoAdvancePaused, handleNext, letters.length, mode, preferences.autoAdvance, preferences.autoAdvanceDelayMs]);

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
    <div className="flex flex-col gap-5" lang={activeLanguage.code}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--ll-ink)] sm:text-4xl">
            {t('modules.alphabet.title')}
          </h1>
          <p className="text-sm font-bold text-[var(--ll-ink-muted)]">
            {script.scriptName} ·{' '}
            {t('alphabet.letterCount', {
              count: formatNumberForLanguage(letters.length, activeLanguage) as unknown as number,
            })}
          </p>
        </div>

        {/* Mode toggle: Explore / Card / Game */}
        <div
          className="inline-flex rounded-2xl border-2 border-[var(--ll-border)] bg-[var(--ll-surface)] p-1"
          role="group"
          aria-label={t('alphabet.viewModeLabel')}
        >
          <button
            type="button"
            onClick={() => {
              audioService.playUiTap();
              setMode('grid');
            }}
            aria-pressed={mode === 'grid'}
            data-testid="mode-grid"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 font-display text-sm font-bold cursor-pointer transition-colors sm:px-4"
            style={{
              backgroundColor: mode === 'grid' ? 'var(--ll-primary)' : 'transparent',
              color: mode === 'grid' ? '#ffffff' : 'var(--ll-ink-muted)',
            }}
          >
            <Grid2X2 className="h-4 w-4" aria-hidden="true" />
            <span>{t('alphabet.gridMode')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioService.playUiTap();
              setMode('card');
            }}
            aria-pressed={mode === 'card'}
            data-testid="mode-card"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 font-display text-sm font-bold cursor-pointer transition-colors sm:px-4"
            style={{
              backgroundColor: mode === 'card' ? 'var(--ll-primary)' : 'transparent',
              color: mode === 'card' ? '#ffffff' : 'var(--ll-ink-muted)',
            }}
          >
            <RectangleHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>{t('alphabet.cardMode')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioService.playUiTap();
              setMode('quiz');
            }}
            aria-pressed={mode === 'quiz'}
            data-testid="mode-quiz"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 font-display text-sm font-bold cursor-pointer transition-colors sm:px-4"
            style={{
              backgroundColor: mode === 'quiz' ? 'var(--ll-grape)' : 'transparent',
              color: mode === 'quiz' ? '#ffffff' : 'var(--ll-ink-muted)',
            }}
          >
            <Gamepad2 className="h-4 w-4" aria-hidden="true" />
            <span>{t('alphabet.quizMode')}</span>
          </button>
        </div>
      </div>

      {/* Script group filters (e.g. Bengali স্বরবর্ণ/ব্যঞ্জনবর্ণ, Hindi स्वर/व्यंजन) */}
      {availableGroups.length >= 2 && mode !== 'quiz' && (
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label={t('alphabet.groupFilterLabel')}
          data-testid="alphabet-group-filters"
        >
          {(['all', ...availableGroups] as Array<'all' | LetterGroup>).map((grp) => {
            const active = selectedGroup === grp;
            const label =
              grp === 'all'
                ? t('alphabet.allGroupsLabel')
                : grp === 'vowel'
                  ? t('alphabet.vowelsLabel')
                  : grp === 'consonant'
                    ? t('alphabet.consonantsLabel')
                    : grp;
            return (
              <button
                key={grp}
                type="button"
                data-testid={`alphabet-group-${grp}`}
                aria-pressed={active}
                onClick={() => {
                  audioService.playUiTap();
                  setSelectedGroup(grp);
                  setSelectedIndex(0);
                }}
                className="toy-press min-h-10 rounded-full border-2 px-4 py-1.5 font-display text-sm font-bold cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--ll-secondary)' : 'var(--ll-surface)',
                  borderColor: active ? 'var(--ll-secondary-dark)' : 'var(--ll-border)',
                  color: active ? '#ffffff' : 'var(--ll-ink)',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      {mode === 'grid' && (
        <AlphabetGrid
          letters={letters}
          script={script}
          scriptCode={activeLanguage.code}
          selectedIndex={safeIndex}
          showBothCases={preferences.showBothCases}
          onSelect={handleSelectTile}
        />
      )}

      {mode === 'card' && (
        <LetterFlashcard
          letter={currentLetter}
          script={script}
          scriptCode={activeLanguage.code}
          index={safeIndex}
          total={letters.length}
          showBothCases={preferences.showBothCases}
          celebrateKey={celebrateKey}
          reducedMotion={preferences.reducedMotion}
          autoAdvanceEnabled={preferences.autoAdvance}
          autoAdvancePaused={autoAdvancePaused}
          onToggleAutoAdvancePause={() => {
            audioService.playUiTap();
            setAutoAdvancePaused((paused) => !paused);
          }}
          onPrev={handlePrev}
          onNext={handleNext}
          onPlayLetter={() => speakLetter()}
          onPlayWord={() => speakWord()}
          onPlayPhonic={() => speakPhonic()}
          onPlayAll={() => speakAll()}
        />
      )}

      {mode === 'quiz' && (
        <LetterQuizGame
          language={activeLanguage}
          difficulty={preferences.quizDifficulty}
          showBothCases={preferences.showBothCases}
          autoPronounce={preferences.autoPronounce}
          reducedMotion={preferences.reducedMotion}
          onDifficultyChange={(quizDifficulty) => updatePreferences({ quizDifficulty })}
        />
      )}
    </div>
  );
}
