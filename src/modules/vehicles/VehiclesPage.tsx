import { useApp } from '@/app/AppContext';
import { VocabularyModuleView } from '@/shared/components/VocabularyModuleView';

export function VehiclesPage() {
  const { activeLanguage } = useApp();
  return (
    <VocabularyModuleView
      moduleId="vehicles"
      data={activeLanguage.vehicles}
      labels={activeLanguage.translations.vehicles}
      accentColor="#0EA5E9"
      accentDark="#0369A1"
    />
  );
}
