import type { QuizDifficultyLevel } from '@/core/storage/preferences';

export const QUIZ_CHOICE_COUNTS: Record<QuizDifficultyLevel, number> = {
  beginner: 2,
  intermediate: 3,
  advanced: 4,
};

export type QuizRoundStatus = 'playing' | 'retry' | 'correct';

export interface QuizRound<T> {
  target: T;
  options: T[];
  solved: boolean;
  attempts: number;
  wrongIds: string[];
  status: QuizRoundStatus;
}

export interface CreateQuizRoundOptions<T> {
  difficulty: QuizDifficultyLevel;
  getId: (item: T) => string;
  /** Avoid showing the exact same target twice in a row when multiple items exist. */
  previousTargetId?: string;
  /** Optional injectable RNG returning values in [0, 1) for deterministic testing. */
  rng?: () => number;
}

export function getChoiceCountForDifficulty(
  difficulty: QuizDifficultyLevel,
  availableCount: number
): number {
  const desired = QUIZ_CHOICE_COUNTS[difficulty] ?? 3;
  return Math.max(0, Math.min(desired, availableCount));
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Generates a single randomized, non-punishing multiple-choice round from any
 * language-pack item collection (letters, numbers, colors, shapes, etc.).
 */
export function createQuizRound<T>(
  items: readonly T[],
  options: CreateQuizRoundOptions<T>
): QuizRound<T> | null {
  if (items.length === 0) return null;

  const rng = options.rng ?? Math.random;
  const candidatePool =
    options.previousTargetId && items.length > 1
      ? items.filter((item) => options.getId(item) !== options.previousTargetId)
      : [...items];
  const pool = candidatePool.length > 0 ? candidatePool : [...items];

  const target = pool[Math.floor(rng() * pool.length)];
  const targetId = options.getId(target);
  const choiceCount = getChoiceCountForDifficulty(options.difficulty, items.length);

  const distractorPool = shuffle(
    items.filter((item) => options.getId(item) !== targetId),
    rng
  );
  const distractors = distractorPool.slice(0, Math.max(0, choiceCount - 1));

  return {
    target,
    options: shuffle([target, ...distractors], rng),
    solved: false,
    attempts: 0,
    wrongIds: [],
    status: 'playing',
  };
}

/**
 * Evaluates a child's choice without penalties or timers.
 * Wrong choices gently mark `status: 'retry'` so the child can keep trying.
 */
export function evaluateQuizAnswer<T>(
  round: QuizRound<T>,
  selectedId: string,
  getId: (item: T) => string
): QuizRound<T> {
  if (round.solved) return round;

  const targetId = getId(round.target);
  if (selectedId === targetId) {
    return {
      ...round,
      solved: true,
      attempts: round.attempts + 1,
      status: 'correct',
    };
  }

  const wrongIds = round.wrongIds.includes(selectedId)
    ? round.wrongIds
    : [...round.wrongIds, selectedId];

  return {
    ...round,
    attempts: round.attempts + 1,
    wrongIds,
    status: 'retry',
  };
}
