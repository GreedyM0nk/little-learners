import { useEffect, useState } from 'react';
import { useApp } from '@/app/AppContext';
import { progressTracker } from '@/core/progress/types';
import { StoryReaderView } from '@/shared/components/StoryReaderView';

export function StoriesPage() {
  const { activeLanguage } = useApp();
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    void progressTracker.getSnapshot().then((snap) => {
      if (!active) return;
      const byLang = snap.completedStoriesByLanguage?.[activeLanguage.code];
      setCompletedIds(byLang ?? []);
    });
    return () => {
      active = false;
    };
  }, [activeLanguage.code]);

  return (
    <StoryReaderView
      data={activeLanguage.stories}
      labels={activeLanguage.translations.stories}
      completedStoryIds={completedIds}
      onStoryCompleted={(storyId) =>
        setCompletedIds((prev) => (prev.includes(storyId) ? prev : [...prev, storyId]))
      }
    />
  );
}
