import { motion } from 'framer-motion';
import { COUNTING_ITEM_TRANSITION } from '@/core/animation/presets';
import { CountingObjectIcon } from './CountingObjectIcon';

export interface CountingObjectsProps {
  count: number;
  label: string;
  symbolId?: string;
  color?: string;
  /** Optional number of trailing objects gently marked as taken away (for subtraction). */
  removedCount?: number;
  /** Optional compact size for equation panels. */
  compact?: boolean;
  testId?: string;
}

export function CountingObjects({
  count,
  label,
  symbolId = 'apple',
  color = '#EF4444',
  removedCount = 0,
  compact = false,
  testId = 'counting-objects',
}: CountingObjectsProps) {
  const safeCount = Math.max(0, Math.min(20, Math.abs(count)));
  const safeRemoved = Math.max(0, Math.min(safeCount, removedCount));

  if (count < 0) {
    return (
      <div
        className="flex items-center justify-center rounded-2xl bg-[var(--ll-surface-soft)] px-4 py-3 text-sm font-bold text-[var(--ll-ink-muted)]"
        data-testid={testId}
      >
        {count}
      </div>
    );
  }

  if (safeCount === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-2xl bg-[var(--ll-surface-soft)] px-4 py-2 text-sm font-extrabold text-[var(--ll-ink-muted)]"
        data-testid={testId}
      >
        0 {label}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center gap-1.5 rounded-2xl bg-[var(--ll-surface-soft)] ${compact ? 'px-3 py-2.5' : 'px-4 py-3'}`}
      data-testid={testId}
      aria-label={`${safeCount} ${label}`}
    >
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        {Array.from({ length: safeCount }, (_, i) => {
          const isRemoved = i >= safeCount - safeRemoved;
          return (
            <motion.span
              key={`${symbolId}-${i}`}
              initial={{ scale: 0, rotate: -12 }}
              animate={{ scale: 1, rotate: 0, opacity: isRemoved ? 0.35 : 1 }}
              transition={COUNTING_ITEM_TRANSITION(i)}
              className={`relative inline-flex items-center justify-center rounded-full bg-white shadow-sm ${compact ? 'h-8 w-8 sm:h-10 sm:w-10' : 'h-9 w-9 sm:h-10 sm:w-10'}`}
            >
              <CountingObjectIcon
                symbolId={symbolId}
                color={color}
                size={compact ? 22 : 24}
              />
              {isRemoved && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 rounded-full border-2 border-[#64748B]"
                />
              )}
              {isRemoved && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute h-0.5 w-6 rotate-45 rounded-full bg-[#64748B]"
                />
              )}
            </motion.span>
          );
        })}
      </div>
    </div>
  );
}
