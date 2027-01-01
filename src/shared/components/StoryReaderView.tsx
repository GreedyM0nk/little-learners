import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { StoriesModuleLabels, StoriesPackData, StoryBook } from '@/core/stories/types';
import { formatNumberForLanguage } from '@/languages/formatters';
import { useApp } from '@/app/AppContext';
import { audioService } from '@/core/audio/audioService';
import { assetResolver } from '@/core/assets/manifest';
import { progressTracker } from '@/core/progress/types';
import { CARD_TRANSITION_VARIANTS } from '@/core/animation/presets';
import { BigButton } from './BigButton';
import { CelebrateBurst } from './CelebrateBurst';

interface StoryReaderViewProps {
  data: StoriesPackData;
  labels: StoriesModuleLabels;
  completedStoryIds?: string[];
  onStoryCompleted?: (storyId: string) => void;
}

export function StoryReaderView({
  data,
  labels,
  completedStoryIds = [],
  onStoryCompleted,
}: StoryReaderViewProps) {
  const { activeLanguage, preferences } = useApp();
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [autoNarration, setAutoNarration] = useState(true);
  const [finished, setFinished] = useState(false);
  const [celebrateKey, setCelebrateKey] = useState(0);

  const activeBook: StoryBook | undefined = data.books.find((b) => b.id === activeBookId);
  const currentPage = activeBook?.pages[pageIndex];
  const isLastPage = Boolean(activeBook && pageIndex >= activeBook.pages.length - 1);

  const resolveImg = (assetId?: string, fallback?: string) =>
    (assetId ? assetResolver.resolvePath(assetId, fallback) : undefined) ?? fallback ?? '';

  const readCurrentPage = useCallback(() => {
    if (!currentPage) return;
    audioService.playUiTap();
    void audioService.playReference(currentPage.narration, activeLanguage.locale);
  }, [activeLanguage.locale, currentPage]);

  // Auto-narrate when switching pages in Automatic mode.
  useEffect(() => {
    if (!activeBook || !currentPage || finished || !autoNarration) return;
    void audioService.playReference(currentPage.narration, activeLanguage.locale);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBookId, pageIndex, finished, autoNarration]);

  const handleOpenBook = (book: StoryBook) => {
    audioService.playSfx('flip');
    setActiveBookId(book.id);
    setPageIndex(0);
    setFinished(false);
    void progressTracker.recordEvent({
      moduleId: 'stories',
      languageCode: activeLanguage.code,
      type: 'item_viewed',
      itemId: book.id,
    });
  };

  const handleBackToLibrary = () => {
    audioService.stopSpeech();
    audioService.playUiTap();
    setActiveBookId(null);
    setFinished(false);
  };

  const handlePrev = () => {
    if (!activeBook || pageIndex <= 0) return;
    audioService.playSfx('flip');
    setPageIndex((i) => Math.max(0, i - 1));
  };

  const handleNextOrFinish = () => {
    if (!activeBook) return;
    if (isLastPage) {
      setFinished(true);
      setCelebrateKey((k) => k + 1);
      audioService.playSuccess();
      void audioService.playReference(data.finishedPhrase, activeLanguage.locale);
      onStoryCompleted?.(activeBook.id);
      void progressTracker.recordEvent({
        moduleId: 'stories',
        languageCode: activeLanguage.code,
        type: 'activity_completed',
        itemId: `story:${activeBook.id}`,
      });
    } else {
      audioService.playSfx('flip');
      setPageIndex((i) => Math.min(activeBook.pages.length - 1, i + 1));
    }
  };

  if (!activeBook) {
    return (
      <div className="flex flex-col gap-5" dir={activeLanguage.script.direction} lang={activeLanguage.code}>
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--ll-ink)] sm:text-4xl">
            {labels.title}
          </h1>
          <p className="text-sm font-bold text-[var(--ll-ink-muted)]">{labels.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" role="list">
          {data.books.map((book) => {
            const done = completedStoryIds.includes(book.id);
            return (
              <button
                key={book.id}
                type="button"
                role="listitem"
                data-testid={`story-card-${book.id}`}
                onClick={() => handleOpenBook(book)}
                className="toy-press relative flex h-full flex-col items-center justify-between gap-4 rounded-[2rem] border-3 p-4 text-center cursor-pointer sm:p-5"
                style={{
                  backgroundColor: book.tint,
                  borderColor: book.color,
                  boxShadow: `0 8px 0 ${book.darkColor}`,
                }}
              >
                {done && (
                  <span
                    className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#22C55E] px-2.5 py-1 text-xs font-extrabold text-white"
                    data-testid={`story-done-${book.id}`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                    {labels.completedBadge}
                  </span>
                )}
                <img
                  src={resolveImg(book.coverAssetId, book.coverPath)}
                  alt={book.coverAlt}
                  className="w-full rounded-2xl object-cover aspect-[16/10]"
                />
                <div className="space-y-1">
                  <h2 className="font-display text-2xl font-extrabold text-[var(--ll-ink)]">
                    {book.title}
                  </h2>
                  <p className="text-sm font-semibold text-[var(--ll-ink-muted)]">
                    {book.subtitle}
                  </p>
                </div>
                <span
                  className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 font-display text-base font-bold text-white"
                  style={{
                    backgroundColor: book.color,
                    boxShadow: `0 4px 0 ${book.darkColor}`,
                  }}
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  {labels.readStory}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-5" data-testid="story-complete-card">
        <div
          className="relative w-full rounded-[2rem] border-4 bg-white p-6 text-center sm:p-8"
          style={{
            borderColor: activeBook.color,
            boxShadow: `0 10px 0 ${activeBook.darkColor}`,
          }}
        >
          <CelebrateBurst triggerKey={celebrateKey} reducedMotion={preferences.reducedMotion} />
          <Sparkles className="mx-auto mb-3 h-12 w-12 text-[#FF9F1C]" aria-hidden="true" />
          <h2 className="font-display text-3xl font-extrabold text-[var(--ll-ink)] sm:text-4xl">
            {labels.storyCompleteTitle}
          </h2>
          <p className="mt-2 text-lg font-semibold text-[var(--ll-ink-muted)]">
            {labels.storyCompleteDesc.replace('{{title}}', activeBook.title)}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <BigButton
              type="button"
              size="md"
              color={activeBook.color}
              shadowColor={activeBook.darkColor}
              onClick={() => {
                setPageIndex(0);
                setFinished(false);
              }}
              data-testid="story-read-again"
            >
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
              {labels.readAgain}
            </BigButton>
            <BigButton
              type="button"
              size="md"
              color="var(--ll-surface-soft)"
              shadowColor="var(--ll-border)"
              textColor="var(--ll-ink)"
              onClick={handleBackToLibrary}
              data-testid="story-back-library"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              {labels.backToLibrary}
            </BigButton>
          </div>
        </div>
      </div>
    );
  }

  if (!currentPage) return null;

  return (
    <div
      className="mx-auto flex w-full max-w-2xl flex-col gap-4"
      dir={activeLanguage.script.direction}
      lang={activeLanguage.code}
      data-testid="story-reader"
    >
      {/* Top reader toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <BigButton
          type="button"
          size="sm"
          color="var(--ll-surface)"
          shadowColor="var(--ll-border)"
          textColor="var(--ll-ink)"
          onClick={handleBackToLibrary}
          data-testid="story-back-library"
          className="border-2 border-[var(--ll-border)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {labels.backToLibrary}
        </BigButton>

        <div className="flex items-center gap-2">
          <span
            className="rounded-full px-3.5 py-1 text-sm font-extrabold text-white"
            style={{ backgroundColor: activeBook.color }}
            data-testid="story-page-counter"
          >
            {labels.pageCounter
              .replace(
                '{{current}}',
                formatNumberForLanguage(pageIndex + 1, activeLanguage)
              )
              .replace(
                '{{total}}',
                formatNumberForLanguage(activeBook.pages.length, activeLanguage)
              )}
          </span>

          <button
            type="button"
            data-testid="story-toggle-narration-mode"
            aria-pressed={autoNarration}
            onClick={() => {
              audioService.playUiTap();
              setAutoNarration((prev) => !prev);
            }}
            className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 border-[var(--ll-border)] bg-[var(--ll-surface)] px-3 py-1 text-xs font-extrabold text-[var(--ll-ink)] cursor-pointer"
          >
            {autoNarration ? (
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            )}
            <span>{autoNarration ? labels.autoModeOn : labels.manualModeOn}</span>
          </button>
        </div>
      </div>

      {/* Illustrated story page */}
      <motion.div
        key={currentPage.id}
        variants={CARD_TRANSITION_VARIANTS}
        initial="initial"
        animate="animate"
        className="rounded-[2rem] border-4 bg-white p-4 sm:p-6"
        style={{
          borderColor: activeBook.color,
          boxShadow: `0 10px 0 ${activeBook.darkColor}`,
        }}
      >
        <div
          className="overflow-hidden rounded-3xl p-2"
          style={{ backgroundColor: currentPage.backgroundTint }}
        >
          <img
            src={resolveImg(currentPage.imageAssetId, currentPage.imagePath)}
            alt={currentPage.imageAlt}
            className="w-full rounded-2xl object-cover aspect-[16/10]"
          />
        </div>

        <p
          className="mt-4 text-center font-display text-2xl font-extrabold leading-snug text-[var(--ll-ink)] sm:text-3xl"
          data-testid="story-page-text"
        >
          {currentPage.text}
        </p>

        {/* Read Aloud / Replay */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <BigButton
            type="button"
            size="sm"
            color={activeBook.color}
            shadowColor={activeBook.darkColor}
            onClick={readCurrentPage}
            data-testid="story-btn-read-aloud"
          >
            <Volume2 className="h-5 w-5" aria-hidden="true" />
            {labels.readAloud}
          </BigButton>
          <BigButton
            type="button"
            size="sm"
            color="var(--ll-secondary)"
            shadowColor="var(--ll-secondary-dark)"
            onClick={readCurrentPage}
            data-testid="story-btn-replay"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {labels.replay}
          </BigButton>
        </div>

        {/* Tap-to-hear vocabulary chips */}
        {currentPage.vocabulary.length > 0 && (
          <div className="mt-4 border-t border-[var(--ll-border)] pt-3 text-center">
            <div className="mb-2 text-xs font-extrabold uppercase tracking-wide text-[var(--ll-ink-muted)]">
              {labels.tapWordsLabel}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {currentPage.vocabulary.map((word) => (
                <button
                  key={word.id}
                  type="button"
                  data-testid={`story-vocab-${word.id}`}
                  onClick={() => {
                    audioService.playSfx('pop');
                    void audioService.playReference(word.audio, activeLanguage.locale);
                    void progressTracker.recordEvent({
                      moduleId: 'stories',
                      languageCode: activeLanguage.code,
                      type: 'item_viewed',
                      itemId: `vocab:${word.id}`,
                    });
                  }}
                  className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 px-4 py-1.5 font-display text-sm font-extrabold text-white cursor-pointer"
                  style={{
                    backgroundColor: word.color ?? activeBook.color,
                    borderColor: '#ffffff',
                    boxShadow: '0 3px 0 rgba(0,0,0,0.18)',
                  }}
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {word.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>

      {/* Previous / Next navigation */}
      <div className="flex items-center justify-between gap-3">
        <BigButton
          type="button"
          size="md"
          color="var(--ll-surface)"
          shadowColor="var(--ll-border)"
          textColor="var(--ll-ink)"
          disabled={pageIndex <= 0}
          onClick={handlePrev}
          data-testid="story-btn-prev"
          className="flex-1 border-2 border-[var(--ll-border)]"
        >
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          {labels.previousPage}
        </BigButton>

        <BigButton
          type="button"
          size="md"
          color="var(--ll-primary)"
          shadowColor="var(--ll-primary-dark)"
          onClick={handleNextOrFinish}
          data-testid="story-btn-next"
          className="flex-1"
        >
          {isLastPage ? labels.finishStory : labels.nextPage}
          <ChevronRight className="h-6 w-6" aria-hidden="true" />
        </BigButton>
      </div>
    </div>
  );
}
