import { PawPrint } from 'lucide-react';
import type { LearningModuleDefinition } from '@/core/modules/types';
import { AnimalsPage } from './AnimalsPage';

export const animalsModule: LearningModuleDefinition = {
  id: 'animals',
  route: '/animals',
  order: 6,
  titleKey: 'modules.animals.title',
  shortTitleKey: 'modules.animals.shortTitle',
  descriptionKey: 'modules.animals.description',
  icon: PawPrint,
  accentColor: '#10B981',
  accentDark: '#047857',
  accentTint: '#ECFDF5',
  component: AnimalsPage,
};
