import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles, Star } from 'lucide-react';

const PARTICLES = [
  { x: -72, y: -56, color: '#FF6B6B', size: 14, kind: 'star' as const },
  { x: 74, y: -52, color: '#FF9F1C', size: 16, kind: 'dot' as const },
  { x: -86, y: 12, color: '#2EC4B6', size: 12, kind: 'dot' as const },
  { x: 88, y: 18, color: '#8B7CFF', size: 15, kind: 'star' as const },
  { x: -40, y: -82, color: '#FFD166', size: 13, kind: 'sparkle' as const },
  { x: 42, y: -78, color: '#52D1A0', size: 14, kind: 'star' as const },
  { x: 0, y: -92, color: '#FF85B3', size: 13, kind: 'sparkle' as const },
];

export interface CelebrateBurstProps {
  triggerKey: number;
  /** Optional explicit override when parent enables reduced animations in app settings. */
  reducedMotion?: boolean;
}

export function CelebrateBurst({ triggerKey, reducedMotion = false }: CelebrateBurstProps) {
  const osReducedMotion = useReducedMotion();

  if (triggerKey <= 0 || osReducedMotion || reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-visible"
    >
      {PARTICLES.map((p, idx) => (
        <motion.span
          key={`${triggerKey}-${idx}`}
          initial={{ opacity: 0.95, scale: 0.4, x: 0, y: 0, rotate: 0 }}
          animate={{ opacity: 0, scale: 1.1, x: p.x, y: p.y, rotate: idx % 2 === 0 ? 35 : -35 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: p.color,
          }}
        >
          {p.kind === 'star' ? (
            <Star style={{ width: p.size, height: p.size, fill: p.color }} />
          ) : p.kind === 'sparkle' ? (
            <Sparkles style={{ width: p.size, height: p.size, fill: p.color }} />
          ) : (
            <span
              style={{
                width: p.size * 0.75,
                height: p.size * 0.75,
                borderRadius: '9999px',
                backgroundColor: p.color,
              }}
            />
          )}
        </motion.span>
      ))}
    </div>
  );
}
