import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Ear, MessageCircle, Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { LetterEntry, ScriptLayoutConfig } from '@/languages/types';
import { assetResolver } from '@/core/assets/manifest';
import { BigButton } from '@/shared/components/BigButton';
import { CelebrateBurst } from '@/shared/components/CelebrateBurst';

interface LetterFlashcardProps {
  letter: LetterEntry;
  script: ScriptLayoutConfig;
  index: number;
  total: number;
  showBothCases: boolean;
  celebrateKey: number;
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
  index,
  total,
  showBothCases,
  celebrateKey,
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
    <div className="flex flex-col items-center gap-5" dir={script.direction}>
      <div className="relative w-full max-w-2xl">
        <CelebrateBurst triggerKey={celebrateKey} />

        <motion.div
          key={letter.id}
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="rounded-[2.25rem] border-4 p-5 sm:p-8"
          style={{
            backgroundColor: '#ffffff',
            borderColor: letter.color,
            boxShadow: `0 12px 0 ${letter.colorDark}, 0 22px 34px -14px rgba(42, 45, 67, 0.22)`,
          }}
        >
          {/* Progress badge */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <span
              className="rounded-full px-3.5 py-1 text-sm font-extrabold text-white"
              style={{ backgroundColor: letter.color }}
              data-testid="flashcard-counter"
            >
              {index + 1} / {total}
            </span>
            <button
              type="button"
              onClick={onPlayAll}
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
            <button
              type="button"
              onClick={onPlayLetter}
              aria-label={`${t('alphabet.listenLetter')}: ${letter.displayPrimary}`}
              className="toy-press flex flex-col items-center justify-center rounded-[1.75rem] p-4 cursor-pointer"
              style={{
                backgroundColor: letter.tint,
                fontFamily: script.fontFamily,
              }}
            >
              <div className="flex items-baseline justify-center gap-3 leading-none">
                <span
                  data-testid="flashcard-primary"
                  className="font-display text-8xl font-extrabold sm:text-9xl"
                  style={{ color: letter.color }}
                >
                  {letter.displayPrimary}
                </span>
                {script.hasCase && showBothCases && letter.displaySecondary && (
                  <span
                    data-testid="flashcard-secondary"
                    className="font-display text-6xl font-bold sm:text-7xl"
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
              >
                {letter.phonicLabel}
              </span>
            </button>

            <button
              type="button"
              onClick={onPlayWord}
              aria-label={`${t('alphabet.listenWord')}: ${letter.word}`}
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
            </button>
          </div>

          {/* Dedicated tactile sound buttons */}
          <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-3">
            <BigButton
              type="button"
              size="md"
              color={letter.color}
              shadowColor={letter.colorDark}
              onClick={onPlayLetter}
              data-testid="btn-play-letter"
              className="flex-col gap-1 px-2 py-3 text-sm sm:flex-row sm:text-base"
            >
              <Volume2 className="h-5 w-5" aria-hidden="true" />
              <span>{t('alphabet.listenLetter')}</span>
            </BigButton>
            <BigButton
              type="button"
              size="md"
              color="var(--ll-secondary)"
              shadowColor="var(--ll-secondary-dark)"
              onClick={onPlayWord}
              data-testid="btn-play-word"
              className="flex-col gap-1 px-2 py-3 text-sm sm:flex-row sm:text-base"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span>{t('alphabet.listenWord')}</span>
            </BigButton>
            <BigButton
              type="button"
              size="md"
              color="var(--ll-grape)"
              shadowColor="var(--ll-grape-dark)"
              onClick={onPlayPhonic}
              data-testid="btn-play-phonic"
              className="flex-col gap-1 px-2 py-3 text-sm sm:flex-row sm:text-base"
            >
              <Ear className="h-5 w-5" aria-hidden="true" />
              <span>{t('alphabet.listenPhonic')}</span>
            </BigButton>
          </div>
        </motion.div>
      </div>

      {/* Previous / Next navigation */}
      <div className="flex w-full max-w-2xl items-center justify-between gap-4">
        <BigButton
          type="button"
          size="lg"
          color="var(--ll-surface)"
          shadowColor="var(--ll-border)"
          textColor="var(--ll-ink)"
          onClick={onPrev}
          data-testid="btn-prev-letter"
          className="flex-1 border-2 border-[var(--ll-border)]"
        >
          {isRtl ? (
            <ChevronRight className="h-7 w-7" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-7 w-7" aria-hidden="true" />
          )}
          <span>{t('alphabet.previous')}</span>
        </BigButton>

        <BigButton
          type="button"
          size="lg"
          color="var(--ll-primary)"
          shadowColor="var(--ll-primary-dark)"
          onClick={onNext}
          data-testid="btn-next-letter"
          className="flex-1"
        >
          <span>{t('alphabet.next')}</span>
          {isRtl ? (
            <ChevronLeft className="h-7 w-7" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-7 w-7" aria-hidden="true" />
          )}
        </BigButton>
      </div>
    </div>
  );
}
