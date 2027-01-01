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
  accentColor: '#5B9FB3',
  accentDark: '#3E7A8C',
  accentTint: '#EAF8FA',
  component: ShapesPage,
};
