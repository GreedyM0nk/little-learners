import { useApp } from '@/app/AppContext';
import { VocabularyModuleView } from '@/shared/components/VocabularyModuleView';

export function FruitsPage() {
  const { activeLanguage } = useApp();
  return (
    <VocabularyModuleView
      moduleId="fruits"
      data={activeLanguage.fruits}
      labels={activeLanguage.translations.fruits}
      accentColor="#EF4444"
      accentDark="#B91C1C"
    />
  );
}
