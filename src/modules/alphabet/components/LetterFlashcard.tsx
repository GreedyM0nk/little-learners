import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Ear, MessageCircle, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { LetterEntry, ScriptLayoutConfig } from '@/languages/types';
import { formatNumberForLanguage } from '@/languages/formatters';
import { assetResolver } from '@/core/assets/manifest';
import { CARD_TRANSITION_VARIANTS, CELEBRATE_POP_VARIANTS } from '@/core/animation/presets';
import { BigButton } from '@/shared/components/BigButton';
import { CelebrateBurst } from '@/shared/components/CelebrateBurst';

interface LetterFlashcardProps {
  letter: LetterEntry;
  script: ScriptLayoutConfig;
  scriptCode?: string;
  index: number;
  total: number;
  showBothCases: boolean;
  celebrateKey: number;
  reducedMotion?: boolean;
  autoAdvanceEnabled?: boolean;
  autoAdvancePaused?: boolean;
  onToggleAutoAdvancePause?: () => void;
  onPrev: () => void;
  onNext: () => void;
  onPlayLetter: () => void;
  onPlayWord: () => void;
  onPlayPhonic: () => void;
  onPlayAll: () => void;
}

export function LetterFlashcard({
  letter,
  script,
  scriptCode,
  index,
  total,
  showBothCases,
  celebrateKey,
  reducedMotion = false,
  autoAdvanceEnabled = false,
  autoAdvancePaused = false,
  onToggleAutoAdvancePause,
  onPrev,
  onNext,
  onPlayLetter,
  onPlayWord,
  onPlayPhonic,
  onPlayAll,
}: LetterFlashcardProps) {
  const { t } = useTranslation();
  const imgSrc = assetResolver.resolvePath(letter.imageAssetId, letter.imagePath) ?? letter.imagePath;
  const isRtl = script.direction === 'rtl';

  return (
    <div className="flex flex-col items-center gap-5" dir={script.direction} lang={scriptCode}>
      <div className="relative w-full max-w-2xl">
        <CelebrateBurst triggerKey={celebrateKey} reducedMotion={reducedMotion} />

        <motion.div
          key={letter.id}
          variants={CARD_TRANSITION_VARIANTS}
          initial="initial"
          animate="animate"
          className="rounded-[2rem] border-4 p-4 sm:rounded-[2.25rem] sm:p-8"
          style={{
            backgroundColor: '#ffffff',
            borderColor: letter.color,
            boxShadow: `0 12px 0 ${letter.colorDark}, 0 22px 34px -14px rgba(42, 45, 67, 0.22)`,
          }}
        >
          {/* Progress badge + optional auto-advance control + Hear All */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="rounded-full px-3.5 py-1 text-sm font-extrabold text-white"
                style={{ backgroundColor: letter.color }}
                data-testid="flashcard-counter"
              >
                {formatNumberForLanguage(index + 1, { script })} / {formatNumberForLanguage(total, { script })}
              </span>
              {autoAdvanceEnabled && onToggleAutoAdvancePause && (
                <button
                  type="button"
                  onClick={onToggleAutoAdvancePause}
                  data-testid="btn-toggle-auto-advance"
                  aria-pressed={!autoAdvancePaused}
                  className="toy-press inline-flex min-h-9 items-center gap-1 rounded-full border-2 border-[var(--ll-border)] bg-[var(--ll-surface-soft)] px-3 py-1 text-xs font-extrabold text-[var(--ll-ink)] cursor-pointer"
                >
                  {autoAdvancePaused ? (
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  )}
                  <span>
                    {autoAdvancePaused
                      ? t('alphabet.autoAdvancePaused')
                      : t('alphabet.autoAdvancePlaying')}
                  </span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onPlayAll}
              data-testid="btn-play-all"
              className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-extrabold cursor-pointer"
              style={{
                backgroundColor: letter.tint,
                color: letter.colorDark,
                boxShadow: `0 3px 0 ${letter.color}55`,
              }}
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              {t('alphabet.playAll')}
            </button>
          </div>

          {/* Letter + Illustration layout */}
          <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-2">
            <motion.button
              key={`glyph-${letter.id}-${celebrateKey}`}
              type="button"
              onClick={onPlayLetter}
              aria-label={`${t('alphabet.listenLetter')}: ${letter.displayPrimary}`}
              variants={CELEBRATE_POP_VARIANTS}
              animate={celebrateKey > 0 ? 'celebrate' : 'idle'}
              className="toy-press flex flex-col items-center justify-center rounded-[1.75rem] p-4 cursor-pointer"
              style={{
                backgroundColor: letter.tint,
                fontFamily: script.fontFamily,
              }}
            >
              <div className="flex items-baseline justify-center gap-2 sm:gap-3 leading-normal">
                <span
                  data-testid="flashcard-primary"
                  className="font-display text-7xl font-extrabold sm:text-9xl"
                  style={{ color: letter.color }}
                >
                  {letter.displayPrimary}
                </span>
                {script.hasCase && showBothCases && letter.displaySecondary && (
                  <span
                    data-testid="flashcard-secondary"
                    className="font-display text-5xl font-bold sm:text-7xl"
                    style={{ color: letter.colorDark }}
                  >
                    {letter.displaySecondary}
                  </span>
                )}
              </div>
              {letter.transliteration && (
                <span className="mt-2 text-base font-bold text-[var(--ll-ink-muted)]">
                  {letter.transliteration}
                </span>
              )}
              <span
                className="mt-3 rounded-full px-3 py-1 text-sm font-extrabold"
                style={{ backgroundColor: '#ffffff', color: letter.colorDark }}
                data-testid="flashcard-phonic"
              >
                {letter.phonicLabel}
              </span>
            </motion.button>

            <motion.button
              key={`word-${letter.id}-${celebrateKey}`}
              type="button"
              onClick={onPlayWord}
              aria-label={`${t('alphabet.listenWord')}: ${letter.word}`}
              variants={CELEBRATE_POP_VARIANTS}
              animate={celebrateKey > 0 ? 'celebrate' : 'idle'}
              className="toy-press flex flex-col items-center gap-3 rounded-[1.75rem] p-3 cursor-pointer"
            >
              <img
                src={imgSrc}
                alt={letter.imageAlt}
                className="h-44 w-44 rounded-3xl object-contain sm:h-52 sm:w-52"
                decoding="async"
              />
              <span
                data-testid="flashcard-word"
                className="font-display text-3xl font-extrabold text-[var(--ll-ink)] sm:text-4xl"
              >
                {letter.word}
              </span>
            </motion.button>
          </div>

          {/* Dedicated tactile sound replay buttons (letter name, word, phonics kept separate) */}
          <div className="mt-5 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-3">
            <BigButton
              type="button"
              size="sm"
              color={letter.color}
              shadowColor={letter.colorDark}
              onClick={onPlayLetter}
              data-testid="btn-play-letter"
              aria-label={`${t('alphabet.replay')} ${t('alphabet.listenLetter')}`}
              className="min-w-0 flex-col gap-1 !px-2 py-2.5 text-xs sm:min-h-14 sm:flex-row sm:gap-2 sm:!px-4 sm:py-3 sm:text-base"
            >
              <RotateCcw className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
              <span className="truncate max-w-full">{t('alphabet.listenLetter')}</span>
            </BigButton>
            <BigButton
              type="button"
              size="sm"
              color="var(--ll-secondary)"
              shadowColor="var(--ll-secondary-dark)"
              onClick={onPlayWord}
              data-testid="btn-play-word"
              aria-label={`${t('alphabet.replay')} ${t('alphabet.listenWord')}`}
              className="min-w-0 flex-col gap-1 !px-2 py-2.5 text-xs sm:min-h-14 sm:flex-row sm:gap-2 sm:!px-4 sm:py-3 sm:text-base"
            >
              <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-full">{t('alphabet.listenWord')}</span>
            </BigButton>
            <BigButton
              type="button"
              size="sm"
              color="var(--ll-grape)"
              shadowColor="var(--ll-grape-dark)"
              onClick={onPlayPhonic}
              data-testid="btn-play-phonic"
              aria-label={`${t('alphabet.replay')} ${t('alphabet.listenPhonic')}`}
              className="min-w-0 flex-col gap-1 !px-2 py-2.5 text-xs sm:min-h-14 sm:flex-row sm:gap-2 sm:!px-4 sm:py-3 sm:text-base"
            >
              <Ear className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-full">{t('alphabet.listenPhonic')}</span>
            </BigButton>
          </div>
        </motion.div>
      </div>

      {/* Previous / Next navigation */}
      <div className="flex w-full max-w-2xl items-center justify-between gap-2.5 sm:gap-4">
        <BigButton
          type="button"
          size="md"
          color="var(--ll-surface)"
          shadowColor="var(--ll-border)"
          textColor="var(--ll-ink)"
          onClick={onPrev}
          data-testid="btn-prev-letter"
          className="min-w-0 flex-1 border-2 border-[var(--ll-border)] !px-3 text-base sm:min-h-16 sm:!px-7 sm:text-xl"
        >
          {isRtl ? (
            <ChevronRight className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" aria-hidden="true" />
          )}
          <span className="truncate">{t('alphabet.previous')}</span>
        </BigButton>

        <BigButton
          type="button"
          size="md"
          color="var(--ll-primary)"
          shadowColor="var(--ll-primary-dark)"
          onClick={onNext}
          data-testid="btn-next-letter"
          className="min-w-0 flex-1 !px-3 text-base sm:min-h-16 sm:!px-7 sm:text-xl"
        >
          <span className="truncate">{t('alphabet.next')}</span>
          {isRtl ? (
            <ChevronLeft className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" aria-hidden="true" />
          )}
        </BigButton>
      </div>
    </div>
  );
}
