import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Gamepad2, Palette, Puzzle, Star, Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '@/app/AppContext';
import type { ColorEntry } from '@/languages/types';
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
import { GentleEncouragement } from '@/shared/components/GentleEncouragement';
import { ModeTabs } from '@/shared/components/ModeTabs';
import { ColorObjectIcon, ColorPatternMark } from './components/ColorObjectIcon';

type ColorsMode = 'explore' | 'quiz' | 'match';

const getColorId = (entry: ColorEntry) => entry.id;

export function ColorsPage() {
  const { t } = useTranslation();
  const { activeLanguage, preferences } = useApp();
  const colors = activeLanguage.colors.items;
  const quizConfig = activeLanguage.colors.quiz;

  const [mode, setMode] = useState<ColorsMode>('explore');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [stars, setStars] = useState(0);
  const [round, setRound] = useState<QuizRound<ColorEntry> | null>(() =>
    createQuizRound(colors, { difficulty: preferences.quizDifficulty, getId: getColorId })
  );
  const [roundKey, setRoundKey] = useState(0);
  const [lastWrongId, setLastWrongId] = useState<string | null>(null);

  const speakColor = useCallback(
    (entry: ColorEntry) => {
      audioService.playSfx('pop');
      void audioService.playReference(entry.audio, activeLanguage.locale);
    },
    [activeLanguage.locale]
  );

  const startNewRound = useCallback(
    (previousTargetId?: string) => {
      const next = createQuizRound(colors, {
        difficulty: preferences.quizDifficulty,
        getId: getColorId,
        previousTargetId,
      });
      setRound(next);
      setLastWrongId(null);
      setRoundKey((k) => k + 1);
    },
    [colors, preferences.quizDifficulty]
  );

  useEffect(() => {
    if (mode === 'quiz' || mode === 'match') {
      startNewRound();
    }
  }, [activeLanguage.code, mode, preferences.quizDifficulty, startNewRound]);

  // Speak prompt automatically when a new quiz/match round opens.
  useEffect(() => {
    if (!round || round.solved || !preferences.autoPronounce) return;
    if (mode === 'quiz') {
      const prompt = quizConfig.promptTemplate.replace('{{color}}', round.target.name);
      void audioService.speak(prompt, { locale: activeLanguage.locale, rate: 0.92 });
    } else if (mode === 'match') {
      const primaryObj = round.target.objects[0];
      if (primaryObj) {
        const prompt = activeLanguage.colors.matchPromptTemplate.replace(
          '{{object}}',
          primaryObj.label
        );
        void audioService.speak(prompt, { locale: activeLanguage.locale, rate: 0.92 });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundKey, mode, preferences.autoPronounce]);

  const handleExploreTap = (entry: ColorEntry) => {
    setSelectedId(entry.id);
    setCelebrateKey((k) => k + 1);
    speakColor(entry);
    void progressTracker.recordEvent({
      moduleId: 'colors',
      languageCode: activeLanguage.code,
      type: 'item_viewed',
      itemId: entry.id,
    });
  };

  const handleChoice = (entry: ColorEntry) => {
    if (!round || round.solved) return;
    const updated = evaluateQuizAnswer(round, entry.id, getColorId);
    setRound(updated);

    if (updated.status === 'correct') {
      const nextStars = stars + 1;
      setStars(nextStars);
      setCelebrateKey((k) => k + 1);
      setLastWrongId(null);
      audioService.playSuccess();
      const phrase = quizConfig.successPhrases[celebrateKey % quizConfig.successPhrases.length];
      void audioService.playSequence(
        phrase ? [phrase, entry.audio] : [entry.audio],
        activeLanguage.locale
      );
      void progressTracker.recordEvent({
        moduleId: 'colors',
        languageCode: activeLanguage.code,
        type: 'activity_completed',
        itemId: `${mode}:${entry.id}`,
        metadata: { score: nextStars, attempts: updated.attempts },
      });
    } else {
      setLastWrongId(entry.id);
      audioService.playRetry();
      const phrase = quizConfig.retryPhrases[updated.attempts % quizConfig.retryPhrases.length];
      if (phrase) {
        void audioService.playReference(phrase, activeLanguage.locale);
      }
      void progressTracker.recordEvent({
        moduleId: 'colors',
        languageCode: activeLanguage.code,
        type: 'quiz_attempt',
        itemId: `${mode}:${entry.id}`,
      });
    }
  };

  const selectedColor = colors.find((c) => c.id === selectedId) ?? colors[0];
  const activeObject = round?.target.objects[0];

  const optionGridClass =
    (round?.options.length ?? 3) === 2
      ? 'grid-cols-2'
      : (round?.options.length ?? 3) === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-2 sm:grid-cols-4';

  return (
    <div className="flex flex-col gap-5" dir={activeLanguage.script.direction} lang={activeLanguage.code}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--ll-ink)] sm:text-4xl">
            {t('colors.title')}
          </h1>
          <p className="text-sm font-bold text-[var(--ll-ink-muted)]">{t('colors.subtitle')}</p>
        </div>

        <ModeTabs<ColorsMode>
          ariaLabel={t('colors.viewModeLabel')}
          activeId={mode}
          onChange={setMode}
          options={[
            { id: 'explore', label: t('colors.exploreMode'), icon: Palette, activeColor: '#EC4899', testId: 'colors-mode-explore' },
            { id: 'quiz', label: t('colors.quizMode'), icon: Gamepad2, activeColor: '#8B7CFF', testId: 'colors-mode-quiz' },
            { id: 'match', label: t('colors.matchMode'), icon: Puzzle, activeColor: '#2EC4B6', testId: 'colors-mode-match' },
          ]}
        />
      </div>

      {mode === 'explore' && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 sm:gap-4" role="list">
            {colors.map((entry) => {
              const active = selectedColor?.id === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  role="listitem"
                  data-testid={`color-card-${entry.id}`}
                  aria-label={entry.name}
                  aria-pressed={active}
                  onClick={() => handleExploreTap(entry)}
                  className="toy-press flex min-h-32 flex-col items-center justify-between gap-2 rounded-[1.5rem] border-3 p-3 cursor-pointer"
                  style={{
                    backgroundColor: entry.hex,
                    borderColor: active ? '#2A2D43' : entry.borderHex ?? entry.darkHex,
                    color: entry.contrastText,
                    boxShadow: `0 6px 0 ${entry.darkHex}`,
                  }}
                >
                  <div className="flex w-full items-center justify-between">
                    <ColorPatternMark pattern={entry.patternHint} color={entry.contrastText} />
                    <Volume2 className="h-4 w-4 opacity-80" aria-hidden="true" />
                  </div>
                  <span className="font-display text-xl font-extrabold sm:text-2xl">
                    {entry.name}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedColor && (
            <motion.div
              key={selectedColor.id}
              variants={CARD_TRANSITION_VARIANTS}
              initial="initial"
              animate="animate"
              className="relative rounded-[2rem] border-4 bg-white p-5 sm:p-6"
              style={{
                borderColor: selectedColor.borderHex ?? selectedColor.hex,
                boxShadow: `0 8px 0 ${selectedColor.darkHex}`,
              }}
              data-testid="color-detail-card"
            >
              <CelebrateBurst triggerKey={celebrateKey} reducedMotion={preferences.reducedMotion} />
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-extrabold text-[var(--ll-ink)]">
                  {t('colors.objectsHeading', { color: selectedColor.name })}
                </h2>
                <BigButton
                  type="button"
                  size="sm"
                  color={selectedColor.hex}
                  shadowColor={selectedColor.darkHex}
                  textColor={selectedColor.contrastText}
                  onClick={() => speakColor(selectedColor)}
                  className={selectedColor.borderHex ? 'border-2 border-slate-400' : ''}
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  {selectedColor.name}
                </BigButton>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {selectedColor.objects.map((obj) => (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => {
                      audioService.playUiTap();
                      void audioService.speak(`${selectedColor.name} ${obj.label}`, {
                        locale: activeLanguage.locale,
                      });
                    }}
                    className="toy-press flex items-center gap-3 rounded-2xl border-2 border-[var(--ll-border)] bg-[var(--ll-surface-soft)] px-4 py-3 text-start cursor-pointer"
                  >
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2"
                      style={{
                        backgroundColor: selectedColor.hex,
                        borderColor: selectedColor.borderHex ?? selectedColor.darkHex,
                      }}
                    >
                      <ColorObjectIcon icon={obj.icon} color={selectedColor.contrastText} size={24} />
                    </span>
                    <span className="font-display text-xl font-extrabold text-[var(--ll-ink)]">
                      {obj.label}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      )}

      {(mode === 'quiz' || mode === 'match') && round && (
        <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4" data-testid={`colors-${mode}`}>
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#FFD166] bg-[#FFF8E1] px-4 py-1.5 font-display text-base font-extrabold text-[#8A5A00]" data-testid="colors-score">
            <Star className="h-5 w-5 fill-[#FF9F1C] text-[#FF9F1C]" aria-hidden="true" />
            <span>{t('colors.scoreLabel', { count: stars })}</span>
          </div>

          <motion.div
            key={`${mode}-${roundKey}`}
            variants={CARD_TRANSITION_VARIANTS}
            initial="initial"
            animate="animate"
            className="relative w-full rounded-[2rem] border-4 border-[#EC4899] bg-white p-5 sm:p-7"
            style={{ boxShadow: '0 10px 0 #BE185D' }}
          >
            <CelebrateBurst triggerKey={celebrateKey} reducedMotion={preferences.reducedMotion} />

            <div className="mb-5 flex flex-col items-center gap-3 text-center">
              {mode === 'match' && activeObject && (
                <div
                  className="flex flex-col items-center gap-2 rounded-3xl border-3 px-6 py-4"
                  style={{
                    backgroundColor: round.target.tint,
                    borderColor: round.target.borderHex ?? round.target.hex,
                  }}
                >
                  <span
                    className="flex h-16 w-16 items-center justify-center rounded-2xl border-2"
                    style={{
                      backgroundColor: round.target.hex,
                      borderColor: round.target.borderHex ?? round.target.darkHex,
                    }}
                  >
                    <ColorObjectIcon
                      icon={activeObject.icon}
                      color={round.target.contrastText}
                      size={34}
                    />
                  </span>
                  <span className="font-display text-2xl font-extrabold text-[var(--ll-ink)]">
                    {activeObject.label}
                  </span>
                </div>
              )}

              <h2 className="font-display text-2xl font-extrabold text-[var(--ll-ink)] sm:text-3xl" data-testid="colors-prompt">
                {mode === 'quiz'
                  ? t('colors.quizPrompt', { color: round.target.name })
                  : t('colors.matchPrompt', { object: activeObject?.label ?? '' })}
              </h2>

              <BigButton
                type="button"
                size="sm"
                color="var(--ll-secondary)"
                shadowColor="var(--ll-secondary-dark)"
                onClick={() => {
                  const text =
                    mode === 'quiz'
                      ? quizConfig.promptTemplate.replace('{{color}}', round.target.name)
                      : activeLanguage.colors.matchPromptTemplate.replace(
                          '{{object}}',
                          activeObject?.label ?? ''
                        );
                  void audioService.speak(text, { locale: activeLanguage.locale });
                }}
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
                {t('colors.hearAgain')}
              </BigButton>
            </div>

            <div className={`grid gap-3.5 ${optionGridClass}`}>
              {round.options.map((opt) => {
                const isTarget = opt.id === round.target.id;
                const isCorrectPicked = round.solved && isTarget;
                const isWrongTried = round.wrongIds.includes(opt.id);
                const isJustWrong = lastWrongId === opt.id && !round.solved;

                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    data-testid={`color-option-${opt.id}`}
                    data-correct={isTarget ? 'true' : 'false'}
                    disabled={round.solved && !isTarget}
                    aria-label={opt.name}
                    onClick={() => handleChoice(opt)}
                    variants={isCorrectPicked ? CELEBRATE_POP_VARIANTS : GENTLE_ENCOURAGE_VARIANTS}
                    animate={isCorrectPicked ? 'celebrate' : isJustWrong ? 'nudge' : 'idle'}
                    className="toy-press relative flex min-h-28 flex-col items-center justify-center gap-2 rounded-[1.5rem] border-4 p-4 cursor-pointer disabled:cursor-default"
                    style={{
                      backgroundColor: opt.hex,
                      borderColor: isCorrectPicked ? '#22C55E' : opt.borderHex ?? opt.darkHex,
                      color: opt.contrastText,
                      opacity: isWrongTried && !round.solved ? 0.55 : round.solved && !isTarget ? 0.45 : 1,
                      boxShadow: `0 7px 0 ${opt.darkHex}`,
                    }}
                  >
                    {isCorrectPicked && (
                      <span className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#22C55E] text-white" aria-hidden="true">
                        <Check className="h-4 w-4 stroke-[3]" />
                      </span>
                    )}
                    <ColorPatternMark pattern={opt.patternHint} color={opt.contrastText} />
                    <span className="font-display text-xl font-extrabold">{opt.name}</span>
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-col items-center gap-3">
              {round.status === 'retry' && (
                <GentleEncouragement message={t('colors.tryAgain')} tone="encourage" testId="colors-feedback" />
              )}
              {round.status === 'correct' && (
                <>
                  <GentleEncouragement
                    message={t('colors.greatJob', { color: round.target.name })}
                    tone="celebrate"
                    testId="colors-feedback"
                  />
                  <BigButton
                    type="button"
                    size="md"
                    color="var(--ll-primary)"
                    shadowColor="var(--ll-primary-dark)"
                    onClick={() => {
                      audioService.playSfx('flip');
                      startNewRound(round.target.id);
                    }}
                    data-testid="colors-next"
                  >
                    <span>{t('colors.nextQuestion')}</span>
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
