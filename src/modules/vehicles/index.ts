import { Car } from 'lucide-react';
import type { LearningModuleDefinition } from '@/core/modules/types';
import { VehiclesPage } from './VehiclesPage';

export const vehiclesModule: LearningModuleDefinition = {
  id: 'vehicles',
  route: '/vehicles',
  order: 9,
  titleKey: 'modules.vehicles.title',
  shortTitleKey: 'modules.vehicles.shortTitle',
  descriptionKey: 'modules.vehicles.description',
  icon: Car,
  accentColor: '#589DB0',
  accentDark: '#3B7787',
  accentTint: '#EAF8FA',
  component: VehiclesPage,
};
