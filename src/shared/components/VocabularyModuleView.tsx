import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Check,
  Ear,
  Gamepad2,
  Image as ImageIcon,
  Music,
  Star,
  Volume2,
} from 'lucide-react';
import type {
  VocabularyItem,
  VocabularyModuleLabels,
  VocabularyPackData,
} from '@/core/vocabulary/types';
import { useApp } from '@/app/AppContext';
import { audioService } from '@/core/audio/audioService';
import { assetResolver } from '@/core/assets/manifest';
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
import { ModeTabs, type ModeTabOption } from '@/shared/components/ModeTabs';

export type VocabularyActivityMode =
  | 'explore'
  | 'listen'
  | 'match-name'
  | 'match-sound'
  | 'quiz';

export interface VocabularyModuleViewProps {
  moduleId: string;
  data: VocabularyPackData;
  labels: VocabularyModuleLabels;
  accentColor: string;
  accentDark: string;
}

const getItemId = (item: VocabularyItem) => item.id;

export function VocabularyModuleView({
  moduleId,
  data,
  labels,
  accentColor,
  accentDark,
}: VocabularyModuleViewProps) {
  const { activeLanguage, preferences } = useApp();
  const [mode, setMode] = useState<VocabularyActivityMode>('explore');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [stars, setStars] = useState(0);
  const [roundKey, setRoundKey] = useState(0);
  const [lastWrongId, setLastWrongId] = useState<string | null>(null);

  const itemsWithSound = useMemo(
    () =>
      data.items.filter(
        (item) => Boolean(item.secondaryAudio) && item.secondaryAudioVerified === true
      ),
    [data.items]
  );
  const hasSoundMode = itemsWithSound.length >= 2;

  const filteredExploreItems = useMemo(
    () =>
      selectedCategoryId === 'all'
        ? data.items
        : data.items.filter((item) => item.categoryId === selectedCategoryId),
    [data.items, selectedCategoryId]
  );

  const activeQuizPool = mode === 'match-sound' ? itemsWithSound : data.items;

  const [round, setRound] = useState<QuizRound<VocabularyItem> | null>(() =>
    createQuizRound(data.items, { difficulty: preferences.quizDifficulty, getId: getItemId })
  );

  const resolveImg = (item: VocabularyItem) =>
    (item.imageAssetId ? assetResolver.resolvePath(item.imageAssetId, item.imagePath) : undefined) ??
    item.imagePath;

  const speakName = useCallback(
    (item: VocabularyItem) => {
      audioService.playSfx('pop');
      void audioService.playReference(item.audio, activeLanguage.locale);
    },
    [activeLanguage.locale]
  );

  const speakSecondarySound = useCallback(
    (item: VocabularyItem) => {
      if (!item.secondaryAudio) return;
      audioService.playSfx('chime');
      void audioService.playReference(item.secondaryAudio, activeLanguage.locale);
    },
    [activeLanguage.locale]
  );

  const startNewRound = useCallback(
    (previousTargetId?: string) => {
      const next = createQuizRound(activeQuizPool, {
        difficulty: preferences.quizDifficulty,
        getId: getItemId,
        previousTargetId,
      });
      setRound(next);
      setLastWrongId(null);
      setRoundKey((k) => k + 1);
    },
    [activeQuizPool, preferences.quizDifficulty]
  );

  useEffect(() => {
    if (mode !== 'explore') {
      startNewRound();
    }
  }, [activeLanguage.code, mode, preferences.quizDifficulty, startNewRound]);

  const speakCurrentPrompt = useCallback(
    (target: VocabularyItem) => {
      if (mode === 'listen') {
        const text = data.quiz.listenPromptTemplate.replace('{{item}}', target.name);
        void audioService.speak(text, { locale: activeLanguage.locale, rate: 0.92 });
      } else if (mode === 'match-name') {
        void audioService.speak(data.quiz.matchNamePrompt, {
          locale: activeLanguage.locale,
          rate: 0.92,
        });
      } else if (mode === 'match-sound' && target.secondaryAudio) {
        void audioService.playReference(target.secondaryAudio, activeLanguage.locale);
      } else if (mode === 'quiz') {
        const text = data.quiz.quizPromptTemplate.replace('{{item}}', target.name);
        void audioService.speak(text, { locale: activeLanguage.locale, rate: 0.92 });
      }
    },
    [activeLanguage.locale, data.quiz, mode]
  );

  useEffect(() => {
    if (!round || round.solved || !preferences.autoPronounce || mode === 'explore') return;
    speakCurrentPrompt(round.target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundKey, mode, preferences.autoPronounce]);

  const handleExploreTap = (item: VocabularyItem) => {
    setSelectedItemId(item.id);
    setCelebrateKey((k) => k + 1);
    speakName(item);
    void progressTracker.recordEvent({
      moduleId,
      languageCode: activeLanguage.code,
      type: 'item_viewed',
      itemId: item.id,
    });
  };

  const handleChoice = (chosen: VocabularyItem) => {
    if (!round || round.solved) return;
    const updated = evaluateQuizAnswer(round, chosen.id, getItemId);
    setRound(updated);

    if (updated.status === 'correct') {
      const nextStars = stars + 1;
      setStars(nextStars);
      setCelebrateKey((k) => k + 1);
      setLastWrongId(null);
      audioService.playSuccess();
      const phrase =
        data.quiz.successPhrases[celebrateKey % Math.max(1, data.quiz.successPhrases.length)];
      void audioService.playSequence(
        phrase ? [phrase, chosen.audio] : [chosen.audio],
        activeLanguage.locale
      );
      void progressTracker.recordEvent({
        moduleId,
        languageCode: activeLanguage.code,
        type: 'activity_completed',
        itemId: `${mode}:${chosen.id}`,
        metadata: { score: nextStars, attempts: updated.attempts },
      });
    } else {
      setLastWrongId(chosen.id);
      audioService.playRetry();
      const phrase =
        data.quiz.retryPhrases[updated.attempts % Math.max(1, data.quiz.retryPhrases.length)];
      if (phrase) {
        void audioService.playReference(phrase, activeLanguage.locale);
      }
      void progressTracker.recordEvent({
        moduleId,
        languageCode: activeLanguage.code,
        type: 'quiz_attempt',
        itemId: `${mode}:${chosen.id}`,
      });
    }
  };

  const tabOptions: ModeTabOption<VocabularyActivityMode>[] = [
    {
      id: 'explore',
      label: labels.exploreMode,
      icon: BookOpen,
      activeColor: accentColor,
      testId: `${moduleId}-mode-explore`,
    },
    {
      id: 'listen',
      label: labels.listenMode,
      icon: Ear,
      activeColor: '#8B7CFF',
      testId: `${moduleId}-mode-listen`,
    },
    {
      id: 'match-name',
      label: labels.matchNameMode,
      icon: ImageIcon,
      activeColor: '#2EC4B6',
      testId: `${moduleId}-mode-match-name`,
    },
    ...(hasSoundMode
      ? [
          {
            id: 'match-sound' as const,
            label: labels.matchSoundMode,
            icon: Music,
            activeColor: '#F59E0B',
            testId: `${moduleId}-mode-match-sound`,
          },
        ]
      : []),
    {
      id: 'quiz',
      label: labels.quizMode,
      icon: Gamepad2,
      activeColor: '#EC4899',
      testId: `${moduleId}-mode-quiz`,
    },
  ];

  const selectedItem =
    filteredExploreItems.find((i) => i.id === selectedItemId) ?? filteredExploreItems[0];

  const optionGridClass =
    (round?.options.length ?? 3) === 2
      ? 'grid-cols-2'
      : (round?.options.length ?? 3) === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-2 sm:grid-cols-4';

  const getCategoryLabel = (catId: string) =>
    data.categories.find((c) => c.id === catId)?.label ?? catId;

  return (
    <div className="flex flex-col gap-5" dir={activeLanguage.script.direction} lang={activeLanguage.code}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--ll-ink)] sm:text-4xl">
            {labels.title}
          </h1>
          <p className="text-sm font-bold text-[var(--ll-ink-muted)]">{labels.subtitle}</p>
        </div>

        <ModeTabs<VocabularyActivityMode>
          ariaLabel={labels.viewModeLabel}
          activeId={mode}
          onChange={setMode}
          options={tabOptions}
        />
      </div>

      {mode === 'explore' && (
        <div className="flex flex-col gap-5">
          {/* Category filter pills */}
          {data.categories.length > 1 && (
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label={labels.allCategories}
            >
              <button
                type="button"
                data-testid={`${moduleId}-cat-all`}
                aria-pressed={selectedCategoryId === 'all'}
                onClick={() => {
                  audioService.playUiTap();
                  setSelectedCategoryId('all');
                }}
                className="toy-press min-h-10 rounded-full border-2 px-4 py-1.5 font-display text-sm font-bold cursor-pointer"
                style={{
                  backgroundColor: selectedCategoryId === 'all' ? accentColor : 'var(--ll-surface)',
                  borderColor: selectedCategoryId === 'all' ? accentDark : 'var(--ll-border)',
                  color: selectedCategoryId === 'all' ? '#ffffff' : 'var(--ll-ink)',
                }}
              >
                {labels.allCategories}
              </button>
              {data.categories.map((cat) => {
                const active = selectedCategoryId === cat.id;
                const catColor = cat.color ?? accentColor;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    data-testid={`${moduleId}-cat-${cat.id}`}
                    aria-pressed={active}
                    onClick={() => {
                      audioService.playUiTap();
                      setSelectedCategoryId(cat.id);
                    }}
                    className="toy-press min-h-10 rounded-full border-2 px-4 py-1.5 font-display text-sm font-bold cursor-pointer"
                    style={{
                      backgroundColor: active ? catColor : 'var(--ll-surface)',
                      borderColor: active ? catColor : 'var(--ll-border)',
                      color: active ? '#ffffff' : 'var(--ll-ink)',
                    }}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Featured item detail card */}
          {selectedItem && (
            <motion.div
              key={selectedItem.id}
              variants={CARD_TRANSITION_VARIANTS}
              initial="initial"
              animate="animate"
              className="relative rounded-[2rem] border-4 bg-white p-5 sm:p-6"
              style={{
                borderColor: selectedItem.color,
                boxShadow: `0 8px 0 ${selectedItem.darkColor}`,
              }}
              data-testid={`${moduleId}-detail-card`}
            >
              <CelebrateBurst triggerKey={celebrateKey} reducedMotion={preferences.reducedMotion} />
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => speakName(selectedItem)}
                  aria-label={`${labels.sayName}: ${selectedItem.name}`}
                  className="toy-press shrink-0 rounded-3xl p-2 cursor-pointer"
                  style={{ backgroundColor: selectedItem.tint }}
                >
                  <img
                    src={resolveImg(selectedItem)}
                    alt={selectedItem.imageAlt}
                    className="h-36 w-36 rounded-2xl object-contain sm:h-40 sm:w-40"
                    decoding="async"
                  />
                </button>

                <div className="flex flex-1 flex-col items-center gap-2.5 text-center sm:items-start sm:text-start">
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                    <h2 className="font-display text-3xl font-extrabold text-[var(--ll-ink)] sm:text-4xl">
                      {selectedItem.name}
                    </h2>
                    <span
                      className="rounded-full px-3 py-1 text-xs font-extrabold text-white"
                      style={{ backgroundColor: selectedItem.color }}
                    >
                      {getCategoryLabel(selectedItem.categoryId)}
                    </span>
                  </div>

                  {selectedItem.description && (
                    <p className="text-base font-semibold text-[var(--ll-ink-muted)] leading-snug">
                      {selectedItem.description}
                    </p>
                  )}

                  {selectedItem.secondarySoundLabel && (
                    <p className="font-display text-lg font-extrabold text-[var(--ll-primary-dark)]">
                      “{selectedItem.secondarySoundLabel}”
                    </p>
                  )}

                  <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
                    <BigButton
                      type="button"
                      size="sm"
                      color={selectedItem.color}
                      shadowColor={selectedItem.darkColor}
                      onClick={() => speakName(selectedItem)}
                      data-testid={`${moduleId}-btn-say-name`}
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      {labels.sayName}
                    </BigButton>
                    {selectedItem.secondaryAudio && (
                      <BigButton
                        type="button"
                        size="sm"
                        color="var(--ll-primary)"
                        shadowColor="var(--ll-primary-dark)"
                        onClick={() => speakSecondarySound(selectedItem)}
                        data-testid={`${moduleId}-btn-hear-sound`}
                      >
                        <Music className="h-4 w-4" aria-hidden="true" />
                        {labels.hearSound}
                      </BigButton>
                    )}
                  </div>

                  {selectedItem.secondaryAudio &&
                    selectedItem.secondaryAudioVerified !== true &&
                    labels.soundPreviewNote && (
                      <p
                        className="text-xs font-semibold text-[var(--ll-ink-muted)]"
                        data-testid={`${moduleId}-sound-preview-note`}
                      >
                        {labels.soundPreviewNote}
                      </p>
                    )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Grid of vocabulary items */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 sm:gap-4" role="list">
            {filteredExploreItems.map((item) => {
              const active = selectedItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="listitem"
                  data-testid={`${moduleId}-card-${item.id}`}
                  aria-label={item.name}
                  aria-pressed={active}
                  onClick={() => handleExploreTap(item)}
                  className="toy-press flex flex-col items-center justify-between gap-2 rounded-[1.5rem] border-3 p-3 cursor-pointer"
                  style={{
                    backgroundColor: item.tint,
                    borderColor: active ? item.darkColor : item.color,
                    boxShadow: `0 6px 0 ${item.darkColor}`,
                  }}
                >
                  <img
                    src={resolveImg(item)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-20 w-20 rounded-2xl object-contain sm:h-24 sm:w-24"
                  />
                  <span className="font-display text-lg font-extrabold text-[var(--ll-ink)] sm:text-xl">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {mode !== 'explore' && round && (
        <div
          className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4"
          data-testid={`${moduleId}-${mode}`}
        >
          <div
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#FFD166] bg-[#FFF8E1] px-4 py-1.5 font-display text-base font-extrabold text-[#8A5A00]"
            data-testid={`${moduleId}-score`}
          >
            <Star className="h-5 w-5 fill-[#FF9F1C] text-[#FF9F1C]" aria-hidden="true" />
            <span>{labels.scoreLabel.replace('{{count}}', String(stars))}</span>
          </div>

          <motion.div
            key={`${mode}-${roundKey}`}
            variants={CARD_TRANSITION_VARIANTS}
            initial="initial"
            animate="animate"
            className="relative w-full rounded-[2rem] border-4 bg-white p-5 sm:p-7"
            style={{
              borderColor: accentColor,
              boxShadow: `0 10px 0 ${accentDark}`,
            }}
          >
            <CelebrateBurst triggerKey={celebrateKey} reducedMotion={preferences.reducedMotion} />

            <div className="mb-5 flex flex-col items-center gap-3 text-center">
              {mode === 'match-name' && (
                <div
                  className="rounded-3xl border-3 p-3"
                  style={{
                    backgroundColor: round.target.tint,
                    borderColor: round.target.color,
                  }}
                >
                  <img
                    src={resolveImg(round.target)}
                    alt={round.target.imageAlt}
                    className="h-36 w-36 rounded-2xl object-contain sm:h-44 sm:w-44"
                  />
                </div>
              )}

              {mode === 'match-sound' && round.target.secondarySoundLabel && (
                <div className="rounded-3xl border-3 border-[#F59E0B] bg-[#FFFBEB] px-6 py-3 font-display text-2xl font-extrabold text-[#92400E] sm:text-3xl">
                  “{round.target.secondarySoundLabel}”
                </div>
              )}

              <h2
                className="font-display text-2xl font-extrabold text-[var(--ll-ink)] sm:text-3xl"
                data-testid={`${moduleId}-prompt`}
              >
                {mode === 'listen' && labels.listenPrompt}
                {mode === 'match-name' && labels.matchNamePrompt}
                {mode === 'match-sound' && labels.matchSoundPrompt}
                {mode === 'quiz' && labels.quizPrompt.replace('{{item}}', round.target.name)}
              </h2>

              <BigButton
                type="button"
                size="sm"
                color="var(--ll-secondary)"
                shadowColor="var(--ll-secondary-dark)"
                onClick={() => speakCurrentPrompt(round.target)}
                data-testid={`${moduleId}-hear-again`}
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
                {labels.hearAgain}
              </BigButton>
            </div>

            <div className={`grid gap-3.5 ${optionGridClass}`}>
              {round.options.map((opt) => {
                const isTarget = opt.id === round.target.id;
                const isCorrectPicked = round.solved && isTarget;
                const isWrongTried = round.wrongIds.includes(opt.id);
                const isJustWrong = lastWrongId === opt.id && !round.solved;
                const showImage = mode !== 'match-name';
                const showLabel = mode === 'match-name' || mode === 'quiz' || round.solved;

                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    data-testid={`${moduleId}-option-${opt.id}`}
                    data-correct={isTarget ? 'true' : 'false'}
                    disabled={round.solved && !isTarget}
                    aria-label={opt.name}
                    onClick={() => handleChoice(opt)}
                    variants={isCorrectPicked ? CELEBRATE_POP_VARIANTS : GENTLE_ENCOURAGE_VARIANTS}
                    animate={isCorrectPicked ? 'celebrate' : isJustWrong ? 'nudge' : 'idle'}
                    className="toy-press relative flex min-h-28 flex-col items-center justify-center gap-2 rounded-[1.5rem] border-4 p-3 cursor-pointer disabled:cursor-default"
                    style={{
                      backgroundColor: isCorrectPicked ? '#E8FAF3' : opt.tint,
                      borderColor: isCorrectPicked ? '#22C55E' : isWrongTried ? '#CBD5E1' : opt.color,
                      opacity:
                        isWrongTried && !round.solved ? 0.55 : round.solved && !isTarget ? 0.45 : 1,
                      boxShadow: `0 7px 0 ${isCorrectPicked ? '#15803D' : isWrongTried ? '#94A3B8' : opt.darkColor}`,
                    }}
                  >
                    {isCorrectPicked && (
                      <span
                        className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#22C55E] text-white"
                        aria-hidden="true"
                      >
                        <Check className="h-4 w-4 stroke-[3]" />
                      </span>
                    )}
                    {showImage && (
                      <img
                        src={resolveImg(opt)}
                        alt={opt.imageAlt}
                        className="h-20 w-20 rounded-xl object-contain sm:h-24 sm:w-24"
                      />
                    )}
                    {showLabel && (
                      <span className="font-display text-xl font-extrabold text-[var(--ll-ink)]">
                        {opt.name}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-col items-center gap-3">
              {round.status === 'retry' && (
                <GentleEncouragement
                  message={labels.tryAgain}
                  tone="encourage"
                  testId={`${moduleId}-feedback`}
                />
              )}
              {round.status === 'correct' && (
                <>
                  <GentleEncouragement
                    message={labels.greatJob.replace('{{item}}', round.target.name)}
                    tone="celebrate"
                    testId={`${moduleId}-feedback`}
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
                    data-testid={`${moduleId}-next`}
                  >
                    <span>{labels.nextQuestion}</span>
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
