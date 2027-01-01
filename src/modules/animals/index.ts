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
  accentColor: '#4DA692',
  accentDark: '#357F6E',
  accentTint: '#EAF8F0',
  component: AnimalsPage,
};
