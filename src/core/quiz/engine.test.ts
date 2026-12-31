import { describe, expect, it } from 'vitest';
import {
  createQuizRound,
  evaluateQuizAnswer,
  getChoiceCountForDifficulty,
} from './engine';

const ITEMS = [
  { id: 'a', label: 'A' },
  { id: 'b', label: 'B' },
  { id: 'c', label: 'C' },
  { id: 'd', label: 'D' },
  { id: 'e', label: 'E' },
];

const getId = (item: { id: string }) => item.id;

function makeSeqRng(values: number[]): () => number {
  let i = 0;
  return () => values[i++ % values.length];
}

describe('Reusable Quiz Engine', () => {
  it('maps difficulty levels to 2, 3, and 4 choices and caps to available items', () => {
    expect(getChoiceCountForDifficulty('beginner', 10)).toBe(2);
    expect(getChoiceCountForDifficulty('intermediate', 10)).toBe(3);
    expect(getChoiceCountForDifficulty('advanced', 10)).toBe(4);
    expect(getChoiceCountForDifficulty('advanced', 2)).toBe(2);
    expect(getChoiceCountForDifficulty('beginner', 0)).toBe(0);
  });

  it('creates randomized rounds with unique choices that always include the target', () => {
    const round = createQuizRound(ITEMS, {
      difficulty: 'advanced',
      getId,
      rng: makeSeqRng([0.2, 0.7, 0.1, 0.85, 0.4]),
    });

    expect(round).not.toBeNull();
    expect(round!.options).toHaveLength(4);
    const ids = round!.options.map(getId);
    expect(new Set(ids).size).toBe(4);
    expect(ids).toContain(round!.target.id);
    expect(round!.status).toBe('playing');
    expect(round!.solved).toBe(false);
  });

  it('avoids repeating the previous target when multiple items exist', () => {
    const round = createQuizRound(ITEMS, {
      difficulty: 'beginner',
      getId,
      previousTargetId: 'a',
      rng: () => 0,
    });

    expect(round!.target.id).not.toBe('a');
    expect(round!.options).toHaveLength(2);
  });

  it('handles wrong answers gently and allows retrying until correct', () => {
    const round = createQuizRound(ITEMS, {
      difficulty: 'intermediate',
      getId,
      rng: () => 0.3,
    })!;

    const wrongOption = round.options.find((o) => o.id !== round.target.id)!;
    const afterWrong = evaluateQuizAnswer(round, wrongOption.id, getId);
    expect(afterWrong.solved).toBe(false);
    expect(afterWrong.status).toBe('retry');
    expect(afterWrong.attempts).toBe(1);
    expect(afterWrong.wrongIds).toEqual([wrongOption.id]);

    // Repeating same wrong option doesn't duplicate wrongIds.
    const afterWrongAgain = evaluateQuizAnswer(afterWrong, wrongOption.id, getId);
    expect(afterWrongAgain.wrongIds).toEqual([wrongOption.id]);
    expect(afterWrongAgain.attempts).toBe(2);

    // Selecting the right option completes the round cleanly.
    const afterCorrect = evaluateQuizAnswer(afterWrongAgain, round.target.id, getId);
    expect(afterCorrect.solved).toBe(true);
    expect(afterCorrect.status).toBe('correct');
    expect(afterCorrect.attempts).toBe(3);

    // Further taps after solved are ignored.
    const afterExtra = evaluateQuizAnswer(afterCorrect, wrongOption.id, getId);
    expect(afterExtra).toBe(afterCorrect);
  });

  it('returns null safely when given an empty item list', () => {
    expect(createQuizRound([], { difficulty: 'beginner', getId })).toBeNull();
  });
});
