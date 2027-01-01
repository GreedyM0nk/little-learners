import { useApp } from '@/app/AppContext';
import { VocabularyModuleView } from '@/shared/components/VocabularyModuleView';

export function VegetablesPage() {
  const { activeLanguage } = useApp();
  return (
    <VocabularyModuleView
      moduleId="vegetables"
      data={activeLanguage.vegetables}
      labels={activeLanguage.translations.vegetables}
      accentColor="#16A34A"
      accentDark="#166534"
    />
  );
}
