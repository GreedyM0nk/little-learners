import { Hash } from 'lucide-react';
import type { LearningModuleDefinition } from '@/core/modules/types';
import { NumbersPage } from './NumbersPage';

export const numbersModule: LearningModuleDefinition = {
  id: 'numbers',
  route: '/numbers',
  order: 2,
  titleKey: 'modules.numbers.title',
  shortTitleKey: 'modules.numbers.shortTitle',
  descriptionKey: 'modules.numbers.description',
  icon: Hash,
  accentColor: '#E5A520',
  accentDark: '#B97D0C',
  accentTint: '#FFF5D9',
  badgeText: '123',
  component: NumbersPage,
};
