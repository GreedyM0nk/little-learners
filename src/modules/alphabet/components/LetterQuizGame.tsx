import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, HelpCircle, Star, Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { LanguagePack, LetterEntry } from '@/languages/types';
import type { QuizDifficultyLevel } from '@/core/storage/preferences';
import {
  createQuizRound,
  evaluateQuizAnswer,
  type QuizRound,
} from '@/core/quiz/engine';
import {
  CARD_TRANSITION_VARIANTS,
  CELEBRATE_POP_VARIANTS,
  GENTLE_ENCOURAGE_VARIANTS,
} from '@/core/animation/presets';
import { audioService } from '@/core/audio/audioService';
import { progressTracker } from '@/core/progress/types';
import { assetResolver } from '@/core/assets/manifest';
import { BigButton } from '@/shared/components/BigButton';
import { CelebrateBurst } from '@/shared/components/CelebrateBurst';
import { GentleEncouragement } from '@/shared/components/GentleEncouragement';

interface LetterQuizGameProps {
  language: LanguagePack;
  difficulty: QuizDifficultyLevel;
  showBothCases: boolean;
  autoPronounce: boolean;
  reducedMotion: boolean;
  onDifficultyChange: (next: QuizDifficultyLevel) => void;
}

const getLetterId = (entry: LetterEntry) => entry.id;

export function LetterQuizGame({
  language,
  difficulty,
  showBothCases,
  autoPronounce,
  reducedMotion,
  onDifficultyChange,
}: LetterQuizGameProps) {
  const { t } = useTranslation();
  const letters = language.alphabet.letters;
  const script = language.script;
  const quizConfig = language.alphabet.quiz;

  const [round, setRound] = useState<QuizRound<LetterEntry> | null>(() =>
    createQuizRound(letters, { difficulty, getId: getLetterId })
  );
  const [stars, setStars] = useState(0);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [lastWrongId, setLastWrongId] = useState<string | null>(null);
  const [roundKey, setRoundKey] = useState(0);

  const speakPrompt = useCallback(
    (entry: LetterEntry) => {
      const template = quizConfig?.promptTemplate ?? t('alphabet.quiz.prompt');
      const promptText = template.replace('{{letter}}', entry.audio.letter.speechText);
      void audioService.speak(promptText, {
        locale: language.locale,
        rate: 0.9,
        pitch: 1.1,
      });
    },
    [language.locale, quizConfig?.promptTemplate, t]
  );

  // Reset round cleanly when language pack or difficulty changes.
  useEffect(() => {
    const next = createQuizRound(letters, { difficulty, getId: getLetterId });
    setRound(next);
    setShowHint(false);
    setLastWrongId(null);
    setRoundKey((k) => k + 1);
  }, [difficulty, language.code, letters]);

  // Optionally speak each new prompt automatically.
  useEffect(() => {
    if (!round || round.solved || !autoPronounce) return;
    speakPrompt(round.target);
    // Only trigger when a new round is created (not on every retry).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundKey, autoPronounce]);

  const handleNextRound = useCallback(() => {
    const next = createQuizRound(letters, {
      difficulty,
      getId: getLetterId,
      previousTargetId: round?.target.id,
    });
    setRound(next);
    setShowHint(false);
    setLastWrongId(null);
    setRoundKey((k) => k + 1);
    audioService.playSfx('flip');
  }, [difficulty, letters, round?.target.id]);

  const handleChoice = useCallback(
    (chosen: LetterEntry) => {
      if (!round || round.solved) return;

      const updated = evaluateQuizAnswer(round, chosen.id, getLetterId);
      setRound(updated);

      if (updated.status === 'correct') {
        const nextStars = stars + 1;
        setStars(nextStars);
        setCelebrateKey((k) => k + 1);
        setLastWrongId(null);
        audioService.playSuccess();

        const phrases = quizConfig?.successPhrases;
        if (phrases && phrases.length > 0) {
          const phrase = phrases[celebrateKey % phrases.length];
          void audioService.playSequence(
            [phrase, chosen.audio.letter, chosen.audio.word],
            language.locale
          );
        } else {
          void audioService.playReference(chosen.audio.letter, language.locale);
        }

        void progressTracker.recordEvent({
          moduleId: 'alphabet',
          languageCode: language.code,
          type: 'activity_completed',
          itemId: `quiz:${chosen.id}`,
          metadata: { difficulty, score: nextStars, attempts: updated.attempts },
        });
      } else {
        setLastWrongId(chosen.id);
        audioService.playRetry();

        const retryPhrases = quizConfig?.retryPhrases;
        if (retryPhrases && retryPhrases.length > 0) {
          const phrase = retryPhrases[updated.attempts % retryPhrases.length];
          void audioService.playReference(phrase, language.locale);
        } else {
          void audioService.speak(t('alphabet.quiz.tryAgain'), {
            locale: language.locale,
            rate: 0.9,
          });
        }

        void progressTracker.recordEvent({
          moduleId: 'alphabet',
          languageCode: language.code,
          type: 'quiz_attempt',
          itemId: `quiz:${chosen.id}`,
        });
      }
    },
    [celebrateKey, difficulty, language.code, language.locale, quizConfig, round, stars, t]
  );

  if (!round) return null;

  const promptText = t('alphabet.quiz.prompt', { letter: round.target.displayPrimary });
  const difficultyLevels: Array<{ id: QuizDifficultyLevel; label: string }> = [
    { id: 'beginner', label: t('alphabet.quiz.beginner') },
    { id: 'intermediate', label: t('alphabet.quiz.intermediate') },
    { id: 'advanced', label: t('alphabet.quiz.advanced') },
  ];

  const hintImg =
    assetResolver.resolvePath(round.target.imageAssetId, round.target.imagePath) ??
    round.target.imagePath;

  const optionGridClass =
    round.options.length === 2
      ? 'grid-cols-2'
      : round.options.length === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-2 sm:grid-cols-4';

  return (
    <div className="flex flex-col items-center gap-5" dir={script.direction} lang={language.code} data-testid="letter-quiz">
      {/* Compact quiz top bar: stars + difficulty selector */}
      <div className="flex w-full max-w-2xl flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-2 rounded-full border-2 border-[#FFD166] bg-[#FFF8E1] px-4 py-1.5 font-display text-base font-extrabold text-[#8A5A00]"
          data-testid="quiz-score"
        >
          <Star className="h-5 w-5 fill-[#FF9F1C] text-[#FF9F1C]" aria-hidden="true" />
          <span>{t('alphabet.quiz.scoreLabel', { count: stars })}</span>
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-2xl border-2 border-[var(--ll-border)] bg-[var(--ll-surface)] p-1"
          role="group"
          aria-label={t('alphabet.quiz.difficultyLabel')}
        >
          {difficultyLevels.map((lvl) => {
            const active = difficulty === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => {
                  onDifficultyChange(lvl.id);
                  audioService.playUiTap();
                }}
                aria-pressed={active}
                data-testid={`quiz-level-${lvl.id}`}
                className="min-h-10 rounded-xl px-3 py-1.5 font-display text-xs font-extrabold cursor-pointer transition-colors sm:text-sm"
                style={{
                  backgroundColor: active ? 'var(--ll-grape)' : 'transparent',
                  color: active ? '#ffffff' : 'var(--ll-ink-muted)',
                }}
              >
                {lvl.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main quiz card */}
      <motion.div
        key={roundKey}
        variants={CARD_TRANSITION_VARIANTS}
        initial="initial"
        animate="animate"
        className="relative w-full max-w-2xl rounded-[2rem] border-4 border-[var(--ll-grape)] bg-white p-5 sm:p-8"
        style={{
          boxShadow: '0 10px 0 var(--ll-grape-dark), 0 20px 32px -14px rgba(42, 45, 67, 0.2)',
        }}
      >
        <CelebrateBurst triggerKey={celebrateKey} reducedMotion={reducedMotion} />

        {/* Question prompt */}
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <h2
            className="font-display text-3xl font-extrabold text-[var(--ll-ink)] sm:text-4xl"
            data-testid="quiz-prompt"
            style={script.fontFamily ? { fontFamily: script.fontFamily } : undefined}
          >
            {promptText}
          </h2>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <BigButton
              type="button"
              size="sm"
              color="var(--ll-secondary)"
              shadowColor="var(--ll-secondary-dark)"
              onClick={() => {
                audioService.playUiTap();
                speakPrompt(round.target);
              }}
              data-testid="quiz-replay-prompt"
            >
              <Volume2 className="h-5 w-5" aria-hidden="true" />
              {t('alphabet.quiz.hearAgain')}
            </BigButton>

            <BigButton
              type="button"
              size="sm"
              color="var(--ll-surface-soft)"
              shadowColor="var(--ll-border)"
              textColor="var(--ll-ink)"
              onClick={() => {
                audioService.playUiTap();
                setShowHint((prev) => !prev);
                void audioService.playReference(round.target.audio.word, language.locale);
              }}
              data-testid="quiz-hint-btn"
              aria-pressed={showHint}
            >
              <HelpCircle className="h-5 w-5" aria-hidden="true" />
              {t('alphabet.quiz.showHint')}
            </BigButton>
          </div>

          {showHint && (
            <div
              className="mt-1 flex items-center gap-3 rounded-2xl border-2 border-[var(--ll-border)] bg-[var(--ll-bg)] px-4 py-2"
              data-testid="quiz-hint-card"
            >
              <img
                src={hintImg}
                alt={round.target.imageAlt}
                className="h-12 w-12 rounded-xl object-contain"
              />
              <span className="font-display text-lg font-extrabold text-[var(--ll-ink)]">
                {round.target.word}
              </span>
            </div>
          )}
        </div>

        {/* Randomized letter choices */}
        <div className={`grid gap-3.5 sm:gap-4 ${optionGridClass}`}>
          {round.options.map((option) => {
            const isTarget = option.id === round.target.id;
            const isCorrectPicked = round.solved && isTarget;
            const isWrongTried = round.wrongIds.includes(option.id);
            const isJustWrong = lastWrongId === option.id && !round.solved;

            const choiceLabel =
              script.hasCase && showBothCases && option.displaySecondary
                ? `${option.displayPrimary} ${option.displaySecondary}`
                : option.displayPrimary;

            return (
              <motion.button
                key={option.id}
                type="button"
                data-testid={`quiz-option-${option.id}`}
                data-correct={isTarget ? 'true' : 'false'}
                onClick={() => handleChoice(option)}
                disabled={round.solved && !isTarget}
                aria-label={choiceLabel}
                variants={isCorrectPicked ? CELEBRATE_POP_VARIANTS : GENTLE_ENCOURAGE_VARIANTS}
                animate={
                  isCorrectPicked ? 'celebrate' : isJustWrong ? 'nudge' : 'idle'
                }
                className="toy-press relative flex min-h-28 flex-col items-center justify-center gap-1 rounded-[1.75rem] border-4 p-4 cursor-pointer disabled:cursor-default sm:min-h-36"
                style={{
                  backgroundColor: isCorrectPicked
                    ? '#E8FAF3'
                    : isWrongTried
                      ? '#F8FAFC'
                      : option.tint,
                  borderColor: isCorrectPicked
                    ? '#22C55E'
                    : isWrongTried
                      ? '#CBD5E1'
                      : option.color,
                  opacity: isWrongTried && !round.solved ? 0.65 : round.solved && !isTarget ? 0.45 : 1,
                  boxShadow: `0 8px 0 ${isCorrectPicked ? '#15803D' : isWrongTried ? '#94A3B8' : option.colorDark}`,
                  fontFamily: script.fontFamily,
                }}
              >
                {isCorrectPicked && (
                  <span
                    className="absolute top-2.5 right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#22C55E] text-white"
                    aria-hidden="true"
                  >
                    <Check className="h-4 w-4 stroke-[3]" />
                  </span>
                )}
                <span
                  className="font-display text-6xl font-extrabold leading-none sm:text-7xl"
                  style={{ color: isWrongTried ? '#64748B' : option.color }}
                >
                  {option.displayPrimary}
                </span>
                {script.hasCase && showBothCases && option.displaySecondary && (
                  <span
                    className="font-display text-3xl font-bold leading-none sm:text-4xl"
                    style={{ color: isWrongTried ? '#64748B' : option.colorDark }}
                  >
                    {option.displaySecondary}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Friendly non-punishing feedback & Next Question */}
        <div className="mt-6 flex flex-col items-center gap-4">
          {round.status === 'retry' && (
            <GentleEncouragement
              message={t('alphabet.quiz.tryAgain')}
              tone="encourage"
              testId="quiz-feedback"
            />
          )}

          {round.status === 'correct' && (
            <>
              <GentleEncouragement
                message={t('alphabet.quiz.greatJob', { letter: round.target.displayPrimary })}
                tone="celebrate"
                testId="quiz-feedback"
              />
              <BigButton
                type="button"
                size="lg"
                color="var(--ll-primary)"
                shadowColor="var(--ll-primary-dark)"
                onClick={handleNextRound}
                data-testid="quiz-next"
              >
                <span>{t('alphabet.quiz.nextQuestion')}</span>
                <ArrowRight className="h-6 w-6" aria-hidden="true" />
              </BigButton>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
