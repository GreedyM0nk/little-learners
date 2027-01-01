import { BookOpen } from 'lucide-react';
import type { LearningModuleDefinition } from '@/core/modules/types';
import { AlphabetPage } from './AlphabetPage';

export const alphabetModule: LearningModuleDefinition = {
  id: 'alphabet',
  route: '/alphabet',
  order: 1,
  titleKey: 'modules.alphabet.title',
  shortTitleKey: 'modules.alphabet.shortTitle',
  descriptionKey: 'modules.alphabet.description',
  icon: BookOpen,
  accentColor: '#F28B70',
  accentDark: '#CF6045',
  accentTint: '#FFF5D9',
  badgeText: 'Aa',
  component: AlphabetPage,
};
