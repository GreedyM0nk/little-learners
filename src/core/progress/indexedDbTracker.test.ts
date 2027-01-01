import { describe, expect, it, beforeEach } from 'vitest';
import { createEmptySnapshot } from './types';
import { applyProgressEvent, IndexedDbProgressTracker } from './indexedDbTracker';

describe('IndexedDbProgressTracker & Reducer', () => {
  let tracker: IndexedDbProgressTracker;

  beforeEach(() => {
    tracker = new IndexedDbProgressTracker();
  });

  it('reduces module sessions, vocabulary, quiz attempts/scores, and story completions cleanly', () => {
    let snap = createEmptySnapshot();
    snap = applyProgressEvent(snap, {
      moduleId: 'animals',
      languageCode: 'en',
      type: 'module_opened',
      timestamp: 100,
    });
    snap = applyProgressEvent(snap, {
      moduleId: 'animals',
      languageCode: 'en',
      type: 'item_viewed',
      itemId: 'lion',
      timestamp: 200,
    });
    snap = applyProgressEvent(snap, {
      moduleId: 'animals',
      languageCode: 'en',
      type: 'quiz_attempt',
      itemId: 'quiz:dog',
      timestamp: 250,
    });
    snap = applyProgressEvent(snap, {
      moduleId: 'animals',
      languageCode: 'en',
      type: 'activity_completed',
      itemId: 'quiz:lion',
      metadata: { score: 2 },
      timestamp: 300,
    });
    snap = applyProgressEvent(snap, {
      moduleId: 'animals',
      languageCode: 'en',
      type: 'activity_completed',
      itemId: 'quiz:cat',
      metadata: { score: 1 },
      timestamp: 350,
    });
    snap = applyProgressEvent(snap, {
      moduleId: 'stories',
      languageCode: 'en',
      type: 'activity_completed',
      itemId: 'story:sunny-garden',
      timestamp: 400,
    });

    expect(snap.lastVisitedModule).toBe('stories');
    expect(snap.learnedVocabulary).toContain('animals:lion');
    expect(snap.completedStories).toContain('sunny-garden');
    expect(snap.modules['en:animals'].sessionsCount).toBe(1);
    expect(snap.modules['en:animals'].quizAttempts).toBe(3);
    // bestQuizScore tracks true max metadata.score (2), not cumulative completedCount
    expect(snap.modules['en:animals'].bestQuizScore).toBe(2);
    // Stories without metadata.score should not inflate bestQuizScore
    expect(snap.modules['en:stories'].bestQuizScore).toBe(0);
    expect(snap.recentActivity).toHaveLength(6);
  });

  it('records, exports JSON, and resets progress in the tracker', async () => {
    await tracker.recordEvent({
      moduleId: 'fruits',
      languageCode: 'en',
      type: 'item_viewed',
      itemId: 'mango',
    });
    await tracker.recordEvent({
      moduleId: 'stories',
      languageCode: 'en',
      type: 'activity_completed',
      itemId: 'story:pip-blue-bus',
    });

    const snap = await tracker.getSnapshot();
    expect(snap.learnedVocabulary).toContain('fruits:mango');
    expect(snap.completedStories).toContain('pip-blue-bus');

    const exported = JSON.parse(await tracker.exportJson());
    expect(exported.completedStories).toEqual(['pip-blue-bus']);

    await tracker.clear();
    const afterClear = await tracker.getSnapshot();
    expect(afterClear.learnedVocabulary).toEqual([]);
    expect(afterClear.completedStories).toEqual([]);
    expect(afterClear.recentActivity).toEqual([]);
  });
});
