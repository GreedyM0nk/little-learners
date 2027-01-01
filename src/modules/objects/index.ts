import { Lamp } from 'lucide-react';
import type { LearningModuleDefinition } from '@/core/modules/types';
import { ObjectsPage } from './ObjectsPage';

export const objectsModule: LearningModuleDefinition = {
  id: 'objects',
  route: '/objects',
  order: 10,
  titleKey: 'modules.objects.title',
  shortTitleKey: 'modules.objects.shortTitle',
  descriptionKey: 'modules.objects.description',
  icon: Lamp,
  accentColor: '#8E83C8',
  accentDark: '#685CA6',
  accentTint: '#F0EAFB',
  component: ObjectsPage,
};
