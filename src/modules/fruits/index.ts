import { Apple } from 'lucide-react';
import type { LearningModuleDefinition } from '@/core/modules/types';
import { FruitsPage } from './FruitsPage';

export const fruitsModule: LearningModuleDefinition = {
  id: 'fruits',
  route: '/fruits',
  order: 7,
  titleKey: 'modules.fruits.title',
  shortTitleKey: 'modules.fruits.shortTitle',
  descriptionKey: 'modules.fruits.description',
  icon: Apple,
  accentColor: '#E67963',
  accentDark: '#BE543E',
  accentTint: '#FFF1ED',
  component: FruitsPage,
};
