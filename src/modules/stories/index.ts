import { BookHeart } from 'lucide-react';
import type { LearningModuleDefinition } from '@/core/modules/types';
import { StoriesPage } from './StoriesPage';

export const storiesModule: LearningModuleDefinition = {
  id: 'stories',
  route: '/stories',
  order: 11,
  titleKey: 'modules.stories.title',
  shortTitleKey: 'modules.stories.shortTitle',
  descriptionKey: 'modules.stories.description',
  icon: BookHeart,
  accentColor: '#E09F24',
  accentDark: '#B5790E',
  accentTint: '#FFF5D9',
  component: StoriesPage,
};
