import type { Transition, Variants } from 'framer-motion';

/**
 * Shared, toddler-friendly animation presets for Little Learners.
 *
 * Principles:
 * - Short, gentle, spring-y motions that feel like soft wooden toys.
 * - Zero flashing, zero rapid strobing, zero overstimulation.
 * - All motion respects `<MotionConfig reducedMotion>` and OS preferences.
 */

export const GENTLE_SPRING: Transition = {
  type: 'spring',
  stiffness: 340,
  damping: 22,
  mass: 0.85,
};

export const SOFT_EASE: Transition = {
  duration: 0.22,
  ease: [0.22, 1, 0.36, 1],
};

export const BUTTON_PRESS_MOTION = {
  whileTap: { scale: 0.96, y: 2 },
  transition: { duration: 0.1 },
};

export const CARD_TRANSITION_VARIANTS: Variants = {
  initial: { opacity: 0, scale: 0.96, y: 10 },
  animate: { opacity: 1, scale: 1, y: 0, transition: SOFT_EASE },
  exit: { opacity: 0, scale: 0.97, y: -6, transition: { duration: 0.15 } },
};

export const RESULT_POP_VARIANTS: Variants = {
  initial: { opacity: 0, scale: 0.85, y: 6 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 380,
      damping: 20,
    },
  },
};

export const GENTLE_ENCOURAGE_VARIANTS: Variants = {
  idle: { x: 0 },
  nudge: {
    x: [0, -5, 5, -3, 3, 0],
    transition: { duration: 0.36, ease: 'easeInOut' },
  },
};

export const CELEBRATE_POP_VARIANTS: Variants = {
  idle: { scale: 1 },
  celebrate: {
    scale: [1, 1.08, 0.99, 1],
    transition: { duration: 0.38, ease: 'easeOut' },
  },
};

export const COUNTING_ITEM_TRANSITION = (index: number): Transition => ({
  delay: Math.min(index * 0.045, 0.35),
  type: 'spring',
  stiffness: 320,
  damping: 20,
});

export const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: SOFT_EASE,
};
