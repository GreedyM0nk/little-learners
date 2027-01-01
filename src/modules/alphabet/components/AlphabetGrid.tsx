import type { LetterEntry, ScriptLayoutConfig } from '@/languages/types';
import { assetResolver } from '@/core/assets/manifest';

interface AlphabetGridProps {
  letters: LetterEntry[];
  script: ScriptLayoutConfig;
  scriptCode?: string;
  selectedIndex: number;
  showBothCases: boolean;
  onSelect: (index: number) => void;
}

const GRID_CLASS_BY_COLS: Record<number, string> = {
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  5: 'grid-cols-5',
  6: 'grid-cols-6',
};

const SM_GRID_CLASS: Record<number, string> = {
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-4',
  5: 'sm:grid-cols-5',
  6: 'sm:grid-cols-6',
};

const MD_GRID_CLASS: Record<number, string> = {
  4: 'md:grid-cols-4',
  5: 'md:grid-cols-5',
  6: 'md:grid-cols-6',
  7: 'md:grid-cols-7',
};

const LG_GRID_CLASS: Record<number, string> = {
  5: 'lg:grid-cols-5',
  6: 'lg:grid-cols-6',
  7: 'lg:grid-cols-7',
  8: 'lg:grid-cols-8',
};

export function AlphabetGrid({
  letters,
  script,
  scriptCode,
  selectedIndex,
  showBothCases,
  onSelect,
}: AlphabetGridProps) {
  const cols = script.gridColumns ?? { base: 3, sm: 4, md: 5, lg: 6 };
  const gridClass = [
    'grid gap-3 sm:gap-4',
    GRID_CLASS_BY_COLS[cols.base] ?? 'grid-cols-3',
    SM_GRID_CLASS[cols.sm] ?? 'sm:grid-cols-4',
    MD_GRID_CLASS[cols.md] ?? 'md:grid-cols-5',
    LG_GRID_CLASS[cols.lg] ?? 'lg:grid-cols-6',
  ].join(' ');

  return (
    <div
      className={gridClass}
      dir={script.direction}
      lang={scriptCode}
      style={script.fontFamily ? { fontFamily: script.fontFamily } : undefined}
      role="list"
      aria-label={script.scriptName}
    >
      {letters.map((entry, idx) => {
        const isSelected = idx === selectedIndex;
        const imgSrc = assetResolver.resolvePath(entry.imageAssetId, entry.imagePath) ?? entry.imagePath;
        const label =
          script.hasCase && showBothCases && entry.displaySecondary
            ? `${entry.displayPrimary} ${entry.displaySecondary}, ${entry.word}`
            : `${entry.displayPrimary}, ${entry.word}`;

        return (
          <button
            key={entry.id}
            type="button"
            role="listitem"
            aria-label={label}
            data-testid={`letter-tile-${entry.id}`}
            onClick={() => onSelect(idx)}
            className="toy-press flex flex-col items-center justify-between gap-1.5 rounded-[1.5rem] border-3 p-2.5 sm:p-3 cursor-pointer transition-transform hover:-translate-y-0.5"
            style={{
              backgroundColor: entry.tint,
              borderColor: isSelected ? entry.color : 'transparent',
              boxShadow: `0 6px 0 ${entry.colorDark}, 0 10px 18px -10px rgba(42, 45, 67, 0.2)`,
            }}
          >
            <div className="flex items-baseline justify-center gap-1 leading-normal">
              <span
                className="font-display text-3xl font-extrabold sm:text-4xl"
                style={{ color: entry.color }}
              >
                {entry.displayPrimary}
              </span>
              {script.hasCase && showBothCases && entry.displaySecondary && (
                <span
                  className="font-display text-xl font-bold opacity-80 sm:text-2xl"
                  style={{ color: entry.colorDark }}
                >
                  {entry.displaySecondary}
                </span>
              )}
            </div>

            <img
              src={imgSrc}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-14 w-14 rounded-xl object-contain sm:h-16 sm:w-16"
            />

            <span className="truncate max-w-full text-xs font-extrabold text-[var(--ll-ink)] sm:text-sm">
              {entry.word}
            </span>
          </button>
        );
      })}
    </div>
  );
}
