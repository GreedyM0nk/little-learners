import { Shapes } from 'lucide-react';
import type { LearningModuleDefinition } from '@/core/modules/types';
import { ShapesPage } from './ShapesPage';

export const shapesModule: LearningModuleDefinition = {
  id: 'shapes',
  route: '/shapes',
  order: 5,
  titleKey: 'modules.shapes.title',
  shortTitleKey: 'modules.shapes.shortTitle',
  descriptionKey: 'modules.shapes.description',
  icon: Shapes,
  accentColor: '#3B82F6',
  accentDark: '#1D4ED8',
  accentTint: '#EFF6FF',
  component: ShapesPage,
};
