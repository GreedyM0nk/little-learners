import { Calculator } from 'lucide-react';
import type { LearningModuleDefinition } from '@/core/modules/types';
import { CalculatorPage } from './CalculatorPage';

export const calculatorModule: LearningModuleDefinition = {
  id: 'calculator',
  route: '/calculator',
  order: 2,
  titleKey: 'modules.calculator.title',
  shortTitleKey: 'modules.calculator.shortTitle',
  descriptionKey: 'modules.calculator.description',
  icon: Calculator,
  accentColor: '#2EC4B6',
  accentDark: '#159488',
  accentTint: '#E9FAF8',
  badgeText: '123',
  component: CalculatorPage,
};
