import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { SOFT_EASE } from '@/core/animation/presets';

export interface GentleEncouragementProps {
  message: string;
  tone?: 'encourage' | 'celebrate';
  testId?: string;
}

/**
 * Reusable child-friendly feedback banner.
 * Uses warm colors, icons, and text labels (never color alone or harsh red errors).
 */
export function GentleEncouragement({
  message,
  tone = 'encourage',
  testId,
}: GentleEncouragementProps) {
  const isCelebrate = tone === 'celebrate';
  const Icon = isCelebrate ? Sparkles : Heart;

  return (
    <motion.div
      role="status"
      aria-live="polite"
      data-testid={testId}
      initial={{ opacity: 0, y: 6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={SOFT_EASE}
      className="flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-center font-display text-base font-bold sm:text-lg"
      style={
        isCelebrate
          ? {
              backgroundColor: '#E8FAF3',
              borderColor: '#52D1A0',
              color: '#0F6A4A',
            }
          : {
              backgroundColor: '#FFF6D8',
              borderColor: '#F5C451',
              color: '#7A5200',
            }
      }
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </motion.div>
  );
}
