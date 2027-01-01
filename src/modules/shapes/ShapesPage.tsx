import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Gamepad2, Puzzle, Shapes, Star, Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '@/app/AppContext';
import type { ShapeEntry } from '@/languages/types';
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
import { ShapeGraphic } from './components/ShapeGraphic';

type ShapesMode = 'explore' | 'quiz' | 'match';

const getShapeId = (entry: ShapeEntry) => entry.id;

export function ShapesPage() {
  const { t } = useTranslation();
  const { activeLanguage, preferences } = useApp();
  const shapes = activeLanguage.shapes.items;
  const quizConfig = activeLanguage.shapes.quiz;

  const [mode, setMode] = useState<ShapesMode>('explore');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [stars, setStars] = useState(0);
  const [round, setRound] = useState<QuizRound<ShapeEntry> | null>(() =>
    createQuizRound(shapes, { difficulty: preferences.quizDifficulty, getId: getShapeId })
  );
  const [roundKey, setRoundKey] = useState(0);
  const [lastWrongId, setLastWrongId] = useState<string | null>(null);

  const speakShape = useCallback(
    (entry: ShapeEntry) => {
      audioService.playSfx('pop');
      void audioService.playReference(entry.audio, activeLanguage.locale);
    },
    [activeLanguage.locale]
  );

  const startNewRound = useCallback(
    (previousTargetId?: string) => {
      const next = createQuizRound(shapes, {
        difficulty: preferences.quizDifficulty,
        getId: getShapeId,
        previousTargetId,
      });
      setRound(next);
      setLastWrongId(null);
      setRoundKey((k) => k + 1);
    },
    [preferences.quizDifficulty, shapes]
  );

  useEffect(() => {
    if (mode === 'quiz' || mode === 'match') {
      startNewRound();
    }
  }, [activeLanguage.code, mode, preferences.quizDifficulty, startNewRound]);

  useEffect(() => {
    if (!round || round.solved || !preferences.autoPronounce) return;
    if (mode === 'quiz') {
      const prompt = quizConfig.promptTemplate.replace('{{shape}}', round.target.name);
      void audioService.speak(prompt, { locale: activeLanguage.locale, rate: 0.92 });
    } else if (mode === 'match') {
      const obj = round.target.objects[0];
      if (obj) {
        const prompt = activeLanguage.shapes.matchPromptTemplate.replace('{{object}}', obj.label);
        void audioService.speak(prompt, { locale: activeLanguage.locale, rate: 0.92 });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundKey, mode, preferences.autoPronounce]);

  const handleExploreTap = (entry: ShapeEntry) => {
    setSelectedId(entry.id);
    setCelebrateKey((k) => k + 1);
    speakShape(entry);
    void progressTracker.recordEvent({
      moduleId: 'shapes',
      languageCode: activeLanguage.code,
      type: 'item_viewed',
      itemId: entry.id,
    });
  };

  const handleChoice = (entry: ShapeEntry) => {
    if (!round || round.solved) return;
    const updated = evaluateQuizAnswer(round, entry.id, getShapeId);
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
        moduleId: 'shapes',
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
        moduleId: 'shapes',
        languageCode: activeLanguage.code,
        type: 'quiz_attempt',
        itemId: `${mode}:${entry.id}`,
      });
    }
  };

  const selectedShape = shapes.find((s) => s.id === selectedId) ?? shapes[0];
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
            {t('shapes.title')}
          </h1>
          <p className="text-sm font-bold text-[var(--ll-ink-muted)]">{t('shapes.subtitle')}</p>
        </div>

        <ModeTabs<ShapesMode>
          ariaLabel={t('shapes.viewModeLabel')}
          activeId={mode}
          onChange={setMode}
          options={[
            { id: 'explore', label: t('shapes.exploreMode'), icon: Shapes, activeColor: '#3B82F6', testId: 'shapes-mode-explore' },
            { id: 'quiz', label: t('shapes.quizMode'), icon: Gamepad2, activeColor: '#8B7CFF', testId: 'shapes-mode-quiz' },
            { id: 'match', label: t('shapes.matchMode'), icon: Puzzle, activeColor: '#2EC4B6', testId: 'shapes-mode-match' },
          ]}
        />
      </div>

      {mode === 'explore' && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4" role="list">
            {shapes.map((entry) => {
              const active = selectedShape?.id === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  role="listitem"
                  data-testid={`shape-card-${entry.id}`}
                  aria-label={entry.name}
                  aria-pressed={active}
                  onClick={() => handleExploreTap(entry)}
                  className="toy-press flex flex-col items-center justify-between gap-2 rounded-[1.5rem] border-3 p-3.5 cursor-pointer"
                  style={{
                    backgroundColor: entry.tint,
                    borderColor: active ? entry.darkColor : entry.color,
                    boxShadow: `0 6px 0 ${entry.darkColor}`,
                  }}
                >
                  <ShapeGraphic shape={entry.id} color={entry.color} size={68} />
                  <span className="font-display text-xl font-extrabold text-[var(--ll-ink)]">
                    {entry.name}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedShape && (
            <motion.div
              key={selectedShape.id}
              variants={CARD_TRANSITION_VARIANTS}
              initial="initial"
              animate="animate"
              className="relative rounded-[2rem] border-4 bg-white p-5 sm:p-6"
              style={{
                borderColor: selectedShape.color,
                boxShadow: `0 8px 0 ${selectedShape.darkColor}`,
              }}
              data-testid="shape-detail-card"
            >
              <CelebrateBurst triggerKey={celebrateKey} reducedMotion={preferences.reducedMotion} />
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                <div
                  className="flex h-32 w-32 shrink-0 items-center justify-center rounded-3xl"
                  style={{ backgroundColor: selectedShape.tint }}
                >
                  <ShapeGraphic shape={selectedShape.id} color={selectedShape.color} size={96} />
                </div>
                <div className="flex-1 text-center sm:text-start">
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                    <h2 className="font-display text-3xl font-extrabold text-[var(--ll-ink)]">
                      {selectedShape.name}
                    </h2>
                    <span
                      className="rounded-full px-3 py-1 text-xs font-extrabold text-white"
                      style={{ backgroundColor: selectedShape.color }}
                    >
                      {selectedShape.sides > 0
                        ? t('shapes.sidesLabel', { count: selectedShape.sides })
                        : t('shapes.noCornersLabel')}
                    </span>
                  </div>
                  <p className="mt-1 text-base font-bold text-[var(--ll-ink-muted)]">
                    {selectedShape.hint}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                    {selectedShape.objects.map((obj) => (
                      <button
                        key={obj.id}
                        type="button"
                        onClick={() => {
                          audioService.playUiTap();
                          void audioService.speak(`${obj.label} is a ${selectedShape.name}`, {
                            locale: activeLanguage.locale,
                          });
                        }}
                        className="toy-press rounded-full border-2 border-[var(--ll-border)] bg-[var(--ll-surface-soft)] px-3.5 py-1.5 font-display text-sm font-extrabold text-[var(--ll-ink)] cursor-pointer"
                      >
                        {obj.label}
                      </button>
                    ))}
                  </div>
                  <div className="mt-4">
                    <BigButton
                      type="button"
                      size="sm"
                      color={selectedShape.color}
                      shadowColor={selectedShape.darkColor}
                      onClick={() => speakShape(selectedShape)}
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      {selectedShape.name}
                    </BigButton>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {(mode === 'quiz' || mode === 'match') && round && (
        <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4" data-testid={`shapes-${mode}`}>
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#FFD166] bg-[#FFF8E1] px-4 py-1.5 font-display text-base font-extrabold text-[#8A5A00]" data-testid="shapes-score">
            <Star className="h-5 w-5 fill-[#FF9F1C] text-[#FF9F1C]" aria-hidden="true" />
            <span>{t('shapes.scoreLabel', { count: stars })}</span>
          </div>

          <motion.div
            key={`${mode}-${roundKey}`}
            variants={CARD_TRANSITION_VARIANTS}
            initial="initial"
            animate="animate"
            className="relative w-full rounded-[2rem] border-4 border-[#3B82F6] bg-white p-5 sm:p-7"
            style={{ boxShadow: '0 10px 0 #1D4ED8' }}
          >
            <CelebrateBurst triggerKey={celebrateKey} reducedMotion={preferences.reducedMotion} />

            <div className="mb-5 flex flex-col items-center gap-3 text-center">
              {mode === 'match' && activeObject && (
                <div className="flex flex-col items-center gap-2 rounded-3xl border-3 border-[var(--ll-border)] bg-[var(--ll-surface-soft)] px-6 py-4">
                  <span className="font-display text-3xl font-extrabold text-[var(--ll-ink)]">
                    {activeObject.label}
                  </span>
                  <span className="text-sm font-bold text-[var(--ll-ink-muted)]">
                    {round.target.hint}
                  </span>
                </div>
              )}

              <h2 className="font-display text-2xl font-extrabold text-[var(--ll-ink)] sm:text-3xl" data-testid="shapes-prompt">
                {mode === 'quiz'
                  ? t('shapes.quizPrompt', { shape: round.target.name })
                  : t('shapes.matchPrompt', { object: activeObject?.label ?? '' })}
              </h2>

              <BigButton
                type="button"
                size="sm"
                color="var(--ll-secondary)"
                shadowColor="var(--ll-secondary-dark)"
                onClick={() => {
                  const text =
                    mode === 'quiz'
                      ? quizConfig.promptTemplate.replace('{{shape}}', round.target.name)
                      : activeLanguage.shapes.matchPromptTemplate.replace(
                          '{{object}}',
                          activeObject?.label ?? ''
                        );
                  void audioService.speak(text, { locale: activeLanguage.locale });
                }}
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
                {t('shapes.hearAgain')}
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
                    data-testid={`shape-option-${opt.id}`}
                    data-correct={isTarget ? 'true' : 'false'}
                    disabled={round.solved && !isTarget}
                    aria-label={opt.name}
                    onClick={() => handleChoice(opt)}
                    variants={isCorrectPicked ? CELEBRATE_POP_VARIANTS : GENTLE_ENCOURAGE_VARIANTS}
                    animate={isCorrectPicked ? 'celebrate' : isJustWrong ? 'nudge' : 'idle'}
                    className="toy-press relative flex min-h-32 flex-col items-center justify-center gap-2 rounded-[1.5rem] border-4 p-3 cursor-pointer disabled:cursor-default"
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
                    <ShapeGraphic shape={opt.id} color={opt.color} size={64} />
                    <span className="font-display text-lg font-extrabold text-[var(--ll-ink)]">
                      {opt.name}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-col items-center gap-3">
              {round.status === 'retry' && (
                <GentleEncouragement message={t('shapes.tryAgain')} tone="encourage" testId="shapes-feedback" />
              )}
              {round.status === 'correct' && (
                <>
                  <GentleEncouragement
                    message={t('shapes.greatJob', { shape: round.target.name })}
                    tone="celebrate"
                    testId="shapes-feedback"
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
                    data-testid="shapes-next"
                  >
                    <span>{t('shapes.nextQuestion')}</span>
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
