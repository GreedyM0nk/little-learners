import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Ear, Hash, ListOrdered, Sparkles, Star, Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '@/app/AppContext';
import type { NumberEntry } from '@/languages/types';
import { formatNumberForLanguage } from '@/languages/formatters';
import { audioService } from '@/core/audio/audioService';
import { progressTracker } from '@/core/progress/types';
import { createQuizRound, evaluateQuizAnswer, type QuizRound } from '@/core/quiz/engine';
import {
  CARD_TRANSITION_VARIANTS,
  CELEBRATE_POP_VARIANTS,
  GENTLE_ENCOURAGE_VARIANTS,
} from '@/core/animation/presets';
import { BigButton } from '@/shared/components/BigButton';
import { CelebrateBurst } from '@/shared/components/CelebrateBurst';
import { CountingObjects } from '@/shared/components/CountingObjects';
import { GentleEncouragement } from '@/shared/components/GentleEncouragement';
import { ModeTabs } from '@/shared/components/ModeTabs';

type NumbersMode = 'explore' | 'count' | 'recognize' | 'sequence';

const getNumberId = (entry: NumberEntry) => String(entry.value);

export function NumbersPage() {
  const { t } = useTranslation();
  const { activeLanguage, preferences } = useApp();
  const numbers = activeLanguage.numbers.items;
  const symbols = activeLanguage.calculator.countingSymbols;
  const currentSymbol = useMemo(
    () =>
      symbols.find((s) => s.id === preferences.countingObjectId) ??
      symbols[0] ?? {
        id: 'apple',
        label: 'apples',
        singularLabel: 'apple',
        color: '#EF4444',
      },
    [preferences.countingObjectId, symbols]
  );

  const [mode, setMode] = useState<NumbersMode>('explore');
  const [selectedValue, setSelectedValue] = useState(1);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [stars, setStars] = useState(0);
  const [roundKey, setRoundKey] = useState(0);
  const [lastWrongId, setLastWrongId] = useState<string | null>(null);

  // Pool for Counting Game stays 1–10 in toddler mode and 1–15 in explorer mode so objects remain easy to count.
  const countPool = useMemo(
    () =>
      numbers.filter((n) =>
        preferences.difficulty === 'explorer' ? n.value >= 1 && n.value <= 15 : n.value >= 1 && n.value <= 10
      ),
    [numbers, preferences.difficulty]
  );

  // Pool for Sequence Game ensures `value - 3` exists inside `numbers`.
  const sequencePool = useMemo(
    () =>
      numbers.filter((n) =>
        preferences.difficulty === 'explorer' ? n.value >= 3 && n.value <= 20 : n.value >= 3 && n.value <= 10
      ),
    [numbers, preferences.difficulty]
  );

  const activePool = mode === 'count' ? countPool : mode === 'sequence' ? sequencePool : numbers;

  const [round, setRound] = useState<QuizRound<NumberEntry> | null>(() =>
    createQuizRound(numbers, { difficulty: preferences.quizDifficulty, getId: getNumberId })
  );

  const labelFor = (count: number) =>
    count === 1 && currentSymbol.singularLabel ? currentSymbol.singularLabel : currentSymbol.label;

  const speakNumber = useCallback(
    (entry: NumberEntry) => {
      audioService.playSfx('pop');
      void audioService.playReference(entry.audio, activeLanguage.locale);
    },
    [activeLanguage.locale]
  );

  const startNewRound = useCallback(
    (previousTargetId?: string) => {
      const next = createQuizRound(activePool, {
        difficulty: preferences.quizDifficulty,
        getId: getNumberId,
        previousTargetId,
      });
      setRound(next);
      setLastWrongId(null);
      setRoundKey((k) => k + 1);
    },
    [activePool, preferences.quizDifficulty]
  );

  useEffect(() => {
    if (mode !== 'explore') {
      startNewRound();
    }
  }, [activeLanguage.code, mode, preferences.difficulty, preferences.quizDifficulty, startNewRound]);

  useEffect(() => {
    if (!round || round.solved || !preferences.autoPronounce || mode === 'explore') return;
    if (mode === 'count') {
      const text = activeLanguage.numbers.countingPromptTemplate.replace(
        '{{objects}}',
        currentSymbol.label
      );
      void audioService.speak(text, { locale: activeLanguage.locale, rate: 0.92 });
    } else if (mode === 'recognize') {
      const text = activeLanguage.numbers.recognitionPromptTemplate.replace(
        '{{number}}',
        round.target.word
      );
      void audioService.speak(text, { locale: activeLanguage.locale, rate: 0.92 });
    } else if (mode === 'sequence') {
      void audioService.speak(activeLanguage.numbers.sequencePromptTemplate, {
        locale: activeLanguage.locale,
        rate: 0.92,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundKey, mode, preferences.autoPronounce]);

  const handleExploreTap = (entry: NumberEntry) => {
    setSelectedValue(entry.value);
    setCelebrateKey((k) => k + 1);
    speakNumber(entry);
    void progressTracker.recordEvent({
      moduleId: 'numbers',
      languageCode: activeLanguage.code,
      type: 'item_viewed',
      itemId: String(entry.value),
    });
  };

  const handleChoice = (entry: NumberEntry) => {
    if (!round || round.solved) return;
    const updated = evaluateQuizAnswer(round, String(entry.value), getNumberId);
    setRound(updated);

    if (updated.status === 'correct') {
      const nextStars = stars + 1;
      setStars(nextStars);
      setCelebrateKey((k) => k + 1);
      setLastWrongId(null);
      audioService.playSuccess();
      const phrases = activeLanguage.numbers.successPhrases;
      const phrase = phrases[celebrateKey % phrases.length];
      void audioService.playSequence(
        phrase ? [phrase, entry.audio] : [entry.audio],
        activeLanguage.locale
      );
      void progressTracker.recordEvent({
        moduleId: 'numbers',
        languageCode: activeLanguage.code,
        type: 'activity_completed',
        itemId: `${mode}:${entry.value}`,
        metadata: { score: nextStars, attempts: updated.attempts },
      });
    } else {
      setLastWrongId(String(entry.value));
      audioService.playRetry();
      const retryPhrases = activeLanguage.numbers.retryPhrases;
      const phrase = retryPhrases[updated.attempts % retryPhrases.length];
      if (phrase) {
        void audioService.playReference(phrase, activeLanguage.locale);
      }
      void progressTracker.recordEvent({
        moduleId: 'numbers',
        languageCode: activeLanguage.code,
        type: 'quiz_attempt',
        itemId: `${mode}:${entry.value}`,
      });
    }
  };

  const selectedNumber = numbers.find((n) => n.value === selectedValue) ?? numbers[0];
  const optionGridClass =
    (round?.options.length ?? 3) === 2
      ? 'grid-cols-2'
      : (round?.options.length ?? 3) === 3
        ? 'grid-cols-3'
        : 'grid-cols-2 sm:grid-cols-4';

  const sequenceValues = round
    ? [round.target.value - 3, round.target.value - 2, round.target.value - 1]
    : [];

  return (
    <div className="flex flex-col gap-5" dir={activeLanguage.script.direction} lang={activeLanguage.code}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--ll-ink)] sm:text-4xl">
            {t('numbers.title')}
          </h1>
          <p className="text-sm font-bold text-[var(--ll-ink-muted)]">{t('numbers.subtitle')}</p>
        </div>

        <ModeTabs<NumbersMode>
          ariaLabel={t('numbers.viewModeLabel')}
          activeId={mode}
          onChange={setMode}
          options={[
            { id: 'explore', label: t('numbers.exploreMode'), icon: Hash, activeColor: '#FF9F1C', testId: 'numbers-mode-explore' },
            { id: 'count', label: t('numbers.countMode'), icon: Sparkles, activeColor: '#22C55E', testId: 'numbers-mode-count' },
            { id: 'recognize', label: t('numbers.recognizeMode'), icon: Ear, activeColor: '#8B7CFF', testId: 'numbers-mode-recognize' },
            { id: 'sequence', label: t('numbers.sequenceMode'), icon: ListOrdered, activeColor: '#0EA5E9', testId: 'numbers-mode-sequence' },
          ]}
        />
      </div>

      {mode === 'explore' && (
        <div className="flex flex-col gap-5">
          {selectedNumber && (
            <motion.div
              key={selectedNumber.value}
              variants={CARD_TRANSITION_VARIANTS}
              initial="initial"
              animate="animate"
              className="relative rounded-[2rem] border-4 bg-white p-5 sm:p-6"
              style={{
                borderColor: selectedNumber.color,
                boxShadow: `0 8px 0 ${selectedNumber.darkColor}`,
              }}
              data-testid="number-detail-card"
            >
              <CelebrateBurst triggerKey={celebrateKey} reducedMotion={preferences.reducedMotion} />
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => speakNumber(selectedNumber)}
                  aria-label={`${selectedNumber.value} ${selectedNumber.word}`}
                  className="toy-press flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-3xl cursor-pointer"
                  style={{ backgroundColor: selectedNumber.tint }}
                >
                  <span
                    className="font-display text-6xl font-extrabold leading-none"
                    style={{ color: selectedNumber.color }}
                  >
                    {formatNumberForLanguage(selectedNumber.value, activeLanguage)}
                  </span>
                </button>

                <div className="flex flex-1 flex-col gap-3 text-center sm:text-start">
                  <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-between">
                    <span className="font-display text-3xl font-extrabold capitalize text-[var(--ll-ink)]">
                      {selectedNumber.word}
                    </span>
                    <BigButton
                      type="button"
                      size="sm"
                      color={selectedNumber.color}
                      shadowColor={selectedNumber.darkColor}
                      onClick={() => speakNumber(selectedNumber)}
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      {selectedNumber.word}
                    </BigButton>
                  </div>
                  <CountingObjects
                    count={selectedNumber.value}
                    label={labelFor(selectedNumber.value)}
                    symbolId={currentSymbol.id}
                    color={currentSymbol.color}
                    testId="number-counting-objects"
                  />
                </div>
              </div>
            </motion.div>
          )}

          <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-7 sm:gap-3" role="list">
            {numbers.map((entry) => {
              const active = selectedNumber?.value === entry.value;
              return (
                <button
                  key={entry.value}
                  type="button"
                  role="listitem"
                  data-testid={`number-tile-${entry.value}`}
                  aria-label={`${entry.value} ${entry.word}`}
                  aria-pressed={active}
                  onClick={() => handleExploreTap(entry)}
                  className="toy-press flex min-h-16 flex-col items-center justify-center rounded-2xl border-3 p-2 cursor-pointer"
                  style={{
                    backgroundColor: active ? entry.color : entry.tint,
                    borderColor: active ? entry.darkColor : entry.color,
                    color: active ? '#ffffff' : entry.darkColor,
                    boxShadow: `0 5px 0 ${entry.darkColor}`,
                  }}
                >
                  <span className="font-display text-2xl font-extrabold sm:text-3xl">
                    {formatNumberForLanguage(entry.value, activeLanguage)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {mode !== 'explore' && round && (
        <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4" data-testid={`numbers-${mode}`}>
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#FFD166] bg-[#FFF8E1] px-4 py-1.5 font-display text-base font-extrabold text-[#8A5A00]" data-testid="numbers-score">
            <Star className="h-5 w-5 fill-[#FF9F1C] text-[#FF9F1C]" aria-hidden="true" />
            <span>{t('numbers.scoreLabel', { count: stars })}</span>
          </div>

          <motion.div
            key={`${mode}-${roundKey}`}
            variants={CARD_TRANSITION_VARIANTS}
            initial="initial"
            animate="animate"
            className="relative w-full rounded-[2rem] border-4 border-[#FF9F1C] bg-white p-5 sm:p-7"
            style={{ boxShadow: '0 10px 0 #D97706' }}
          >
            <CelebrateBurst triggerKey={celebrateKey} reducedMotion={preferences.reducedMotion} />

            <div className="mb-5 flex flex-col items-center gap-4 text-center">
              <h2 className="font-display text-2xl font-extrabold text-[var(--ll-ink)] sm:text-3xl" data-testid="numbers-prompt">
                {mode === 'count' && t('numbers.countPrompt', { objects: currentSymbol.label })}
                {mode === 'recognize' && t('numbers.recognizePrompt', { number: round.target.word })}
                {mode === 'sequence' && t('numbers.sequencePrompt')}
              </h2>

              {mode === 'count' && (
                <div className="w-full">
                  <CountingObjects
                    count={round.target.value}
                    label={labelFor(round.target.value)}
                    symbolId={currentSymbol.id}
                    color={currentSymbol.color}
                    testId="numbers-quiz-objects"
                  />
                </div>
              )}

              {mode === 'sequence' && (
                <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3" data-testid="numbers-sequence-row">
                  {sequenceValues.map((val) => (
                    <span
                      key={val}
                      className="flex h-16 w-16 items-center justify-center rounded-2xl border-3 border-[var(--ll-secondary)] bg-[#E9FAF8] font-display text-3xl font-extrabold text-[var(--ll-secondary-dark)] sm:h-20 sm:w-20 sm:text-4xl"
                    >
                      {formatNumberForLanguage(val, activeLanguage)}
                    </span>
                  ))}
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl border-3 border-dashed border-[var(--ll-primary)] bg-[var(--ll-surface-soft)] font-display text-3xl font-extrabold text-[var(--ll-primary-dark)] sm:h-20 sm:w-20 sm:text-4xl">
                    ?
                  </span>
                </div>
              )}

              <BigButton
                type="button"
                size="sm"
                color="var(--ll-secondary)"
                shadowColor="var(--ll-secondary-dark)"
                onClick={() => {
                  const text =
                    mode === 'count'
                      ? activeLanguage.numbers.countingPromptTemplate.replace('{{objects}}', currentSymbol.label)
                      : mode === 'recognize'
                        ? activeLanguage.numbers.recognitionPromptTemplate.replace('{{number}}', round.target.word)
                        : activeLanguage.numbers.sequencePromptTemplate;
                  void audioService.speak(text, { locale: activeLanguage.locale });
                }}
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
                {t('numbers.hearAgain')}
              </BigButton>
            </div>

            <div className={`grid gap-3.5 ${optionGridClass}`}>
              {round.options.map((opt) => {
                const isTarget = opt.value === round.target.value;
                const isCorrectPicked = round.solved && isTarget;
                const isWrongTried = round.wrongIds.includes(String(opt.value));
                const isJustWrong = lastWrongId === String(opt.value) && !round.solved;

                return (
                  <motion.button
                    key={opt.value}
                    type="button"
                    data-testid={`number-option-${opt.value}`}
                    data-correct={isTarget ? 'true' : 'false'}
                    disabled={round.solved && !isTarget}
                    aria-label={`${opt.value} ${opt.word}`}
                    onClick={() => handleChoice(opt)}
                    variants={isCorrectPicked ? CELEBRATE_POP_VARIANTS : GENTLE_ENCOURAGE_VARIANTS}
                    animate={isCorrectPicked ? 'celebrate' : isJustWrong ? 'nudge' : 'idle'}
                    className="toy-press relative flex min-h-24 flex-col items-center justify-center rounded-[1.5rem] border-4 p-3 cursor-pointer disabled:cursor-default sm:min-h-28"
                    style={{
                      backgroundColor: isCorrectPicked ? '#E8FAF3' : opt.tint,
                      borderColor: isCorrectPicked ? '#22C55E' : isWrongTried ? '#CBD5E1' : opt.color,
                      opacity: isWrongTried && !round.solved ? 0.55 : round.solved && !isTarget ? 0.45 : 1,
                      boxShadow: `0 7px 0 ${isCorrectPicked ? '#15803D' : isWrongTried ? '#94A3B8' : opt.darkColor}`,
                    }}
                  >
                    {isCorrectPicked && (
                      <span className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#22C55E] text-white" aria-hidden="true">
                        <Check className="h-4 w-4 stroke-[3]" />
                      </span>
                    )}
                    <span
                      className="font-display text-5xl font-extrabold leading-none"
                      style={{ color: isWrongTried ? '#64748B' : opt.color }}
                    >
                      {formatNumberForLanguage(opt.value, activeLanguage)}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-col items-center gap-3">
              {round.status === 'retry' && (
                <GentleEncouragement message={t('numbers.tryAgain')} tone="encourage" testId="numbers-feedback" />
              )}
              {round.status === 'correct' && (
                <>
                  <GentleEncouragement
                    message={t('numbers.greatJob', {
                      number: formatNumberForLanguage(round.target.value, activeLanguage),
                    })}
                    tone="celebrate"
                    testId="numbers-feedback"
                  />
                  <BigButton
                    type="button"
                    size="md"
                    color="var(--ll-primary)"
                    shadowColor="var(--ll-primary-dark)"
                    onClick={() => {
                      audioService.playSfx('flip');
                      startNewRound(String(round.target.value));
                    }}
                    data-testid="numbers-next"
                  >
                    <span>{t('numbers.nextQuestion')}</span>
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </BigButton>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
