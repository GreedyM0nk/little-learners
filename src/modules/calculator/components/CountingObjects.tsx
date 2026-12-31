import { motion } from 'framer-motion';
import { Circle, Flower2, Heart, Star } from 'lucide-react';

interface CountingObjectsProps {
  count: number;
  label: string;
  symbolId?: string;
  color?: string;
}

const ICONS = {
  star: Star,
  heart: Heart,
  circle: Circle,
  flower: Flower2,
} as const;

export function CountingObjects({
  count,
  label,
  symbolId = 'star',
  color = '#FF9F1C',
}: CountingObjectsProps) {
  const Icon = ICONS[symbolId as keyof typeof ICONS] ?? Star;
  const safeCount = Math.max(0, Math.min(20, Math.abs(count)));

  if (count < 0) {
    return (
      <div
        className="flex items-center justify-center rounded-2xl bg-[var(--ll-surface-soft)] px-4 py-3 text-sm font-bold text-[var(--ll-ink-muted)]"
        data-testid="counting-objects"
      >
        {count}
      </div>
    );
  }

  if (safeCount === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-2xl bg-[var(--ll-surface-soft)] px-4 py-2 text-sm font-extrabold text-[var(--ll-ink-muted)]"
        data-testid="counting-objects"
      >
        0 {label}
      </div>
    );
  }

  return (
    <div
      className="flex flex-col items-center gap-2 rounded-2xl bg-[var(--ll-surface-soft)] px-4 py-3"
      data-testid="counting-objects"
      aria-label={`${safeCount} ${label}`}
    >
      <div className="flex flex-wrap items-center justify-center gap-2">
        {Array.from({ length: safeCount }, (_, i) => (
          <motion.span
            key={i}
            initial={{ scale: 0, rotate: -15 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: Math.min(i * 0.03, 0.35), type: 'spring', stiffness: 320, damping: 18 }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm sm:h-9 sm:w-9"
          >
            <Icon className="h-5 w-5 sm:h-6 sm:w-6" style={{ color, fill: color }} aria-hidden="true" />
          </motion.span>
        ))}
      </div>
    </div>
  );
}
