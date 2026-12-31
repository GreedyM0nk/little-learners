import { describe, expect, it, beforeEach } from 'vitest';
import { BookOpen } from 'lucide-react';
import { moduleRegistry } from './registry';
import { registerBuiltInModules } from './registerBuiltIns';

describe('ModuleRegistry', () => {
  beforeEach(() => {
    moduleRegistry.clear();
  });

  it('registers all 5 built-in Phase 3 modules in order', () => {
    registerBuiltInModules();
    const ids = moduleRegistry.getAll().map((m) => m.id);
    expect(ids).toEqual(['alphabet', 'numbers', 'calculator', 'colors', 'shapes']);
  });

  it('allows dynamically registering a new module without modifying core code', () => {
    registerBuiltInModules();
    moduleRegistry.register({
      id: 'animals',
      route: '/animals',
      order: 6,
      titleKey: 'modules.animals.title',
      shortTitleKey: 'modules.animals.short',
      descriptionKey: 'modules.animals.desc',
      icon: BookOpen,
      accentColor: '#10B981',
      accentDark: '#047857',
      accentTint: '#ECFDF5',
      component: () => null,
    });

    expect(moduleRegistry.getAll().map((m) => m.id)).toEqual([
      'alphabet',
      'numbers',
      'calculator',
      'colors',
      'shapes',
      'animals',
    ]);
  });

  it('hides disabled modules by default', () => {
    registerBuiltInModules();
    moduleRegistry.register({
      ...moduleRegistry.get('alphabet')!,
      enabled: false,
    });
    expect(moduleRegistry.getAll().map((m) => m.id)).toEqual([
      'numbers',
      'calculator',
      'colors',
      'shapes',
    ]);
    expect(moduleRegistry.getAll({ includeDisabled: true })).toHaveLength(5);
  });
});
