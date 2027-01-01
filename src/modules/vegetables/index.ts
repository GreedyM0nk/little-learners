import { Carrot } from 'lucide-react';
import type { LearningModuleDefinition } from '@/core/modules/types';
import { VegetablesPage } from './VegetablesPage';

export const vegetablesModule: LearningModuleDefinition = {
  id: 'vegetables',
  route: '/vegetables',
  order: 8,
  titleKey: 'modules.vegetables.title',
  shortTitleKey: 'modules.vegetables.shortTitle',
  descriptionKey: 'modules.vegetables.description',
  icon: Carrot,
  accentColor: '#5EA67F',
  accentDark: '#3F7D5C',
  accentTint: '#EAF8F0',
  component: VegetablesPage,
};
