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
  accentColor: '#FF6B6B',
  accentDark: '#D94343',
  accentTint: '#FFF1F1',
  badgeText: 'Aa',
  component: AlphabetPage,
};
