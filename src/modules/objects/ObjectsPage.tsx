import { useApp } from '@/app/AppContext';
import { VocabularyModuleView } from '@/shared/components/VocabularyModuleView';

export function ObjectsPage() {
  const { activeLanguage } = useApp();
  return (
    <VocabularyModuleView
      moduleId="objects"
      data={activeLanguage.objects}
      labels={activeLanguage.translations.objects}
      accentColor="#8B5CF6"
      accentDark="#6D28D9"
    />
  );
}
