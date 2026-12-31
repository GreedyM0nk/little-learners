import { Palette } from 'lucide-react';
import type { LearningModuleDefinition } from '@/core/modules/types';
import { ColorsPage } from './ColorsPage';

export const colorsModule: LearningModuleDefinition = {
  id: 'colors',
  route: '/colors',
  order: 4,
  titleKey: 'modules.colors.title',
  shortTitleKey: 'modules.colors.shortTitle',
  descriptionKey: 'modules.colors.description',
  icon: Palette,
  accentColor: '#EC4899',
  accentDark: '#BE185D',
  accentTint: '#FDF2F8',
  component: ColorsPage,
};
