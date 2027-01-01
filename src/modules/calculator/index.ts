import { Calculator } from 'lucide-react';
import type { LearningModuleDefinition } from '@/core/modules/types';
import { CalculatorPage } from './CalculatorPage';

export const calculatorModule: LearningModuleDefinition = {
  id: 'calculator',
  route: '/calculator',
  order: 3,
  titleKey: 'modules.calculator.title',
  shortTitleKey: 'modules.calculator.shortTitle',
  descriptionKey: 'modules.calculator.description',
  icon: Calculator,
  accentColor: '#4B9AA6',
  accentDark: '#357680',
  accentTint: '#EAF8FA',
  badgeText: '+−=',
  component: CalculatorPage,
};
