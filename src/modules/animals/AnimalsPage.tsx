import { useApp } from '@/app/AppContext';
import { VocabularyModuleView } from '@/shared/components/VocabularyModuleView';

/**
 * Animals learning module powered entirely by the reusable VocabularyModuleView.
 * Zero duplicated game, audio, or layout logic!
 */
export function AnimalsPage() {
  const { activeLanguage } = useApp();

  return (
    <VocabularyModuleView
      moduleId="animals"
      data={activeLanguage.animals}
      labels={activeLanguage.translations.animals}
      accentColor="#10B981"
      accentDark="#047857"
    />
  );
}
