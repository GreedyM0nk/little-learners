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
  accentColor: '#8E83C8',
  accentDark: '#685CA6',
  accentTint: '#F0EAFB',
  component: ColorsPage,
};
