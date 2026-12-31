import { motion, useReducedMotion } from 'framer-motion';

const PARTICLES = [
  { x: -72, y: -56, color: '#FF6B6B', size: 12 },
  { x: 74, y: -52, color: '#FF9F1C', size: 14 },
  { x: -86, y: 12, color: '#2EC4B6', size: 11 },
  { x: 88, y: 18, color: '#8B7CFF', size: 13 },
  { x: -40, y: -82, color: '#FFD166', size: 11 },
  { x: 42, y: -78, color: '#52D1A0', size: 12 },
  { x: 0, y: -92, color: '#FF85B3', size: 10 },
];

export function CelebrateBurst({ triggerKey }: { triggerKey: number }) {
  const prefersReducedMotion = useReducedMotion();

  if (triggerKey <= 0 || prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
    >
      {PARTICLES.map((p, idx) => (
        <motion.span
          key={`${triggerKey}-${idx}`}
          initial={{ opacity: 1, scale: 0.4, x: 0, y: 0 }}
          animate={{ opacity: 0, scale: 1.15, x: p.x, y: p.y }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            width: p.size,
            height: p.size,
            borderRadius: idx % 2 === 0 ? '9999px' : '4px',
            backgroundColor: p.color,
            rotate: idx * 35,
          }}
        />
      ))}
    </div>
  );
}
