import { describe, expect, it, beforeEach } from 'vitest';
import { BookOpen } from 'lucide-react';
import { moduleRegistry } from './registry';
import { registerBuiltInModules } from './registerBuiltIns';

describe('ModuleRegistry', () => {
  beforeEach(() => {
    moduleRegistry.clear();
  });

  it('registers all 6 built-in modules in order', () => {
    registerBuiltInModules();
    const ids = moduleRegistry.getAll().map((m) => m.id);
    expect(ids).toEqual(['alphabet', 'numbers', 'calculator', 'colors', 'shapes', 'animals']);
  });

  it('allows dynamically registering a new module without modifying core code', () => {
    registerBuiltInModules();
    moduleRegistry.register({
      id: 'stories',
      route: '/stories',
      order: 7,
      titleKey: 'modules.stories.title',
      shortTitleKey: 'modules.stories.short',
      descriptionKey: 'modules.stories.desc',
      icon: BookOpen,
      accentColor: '#6366F1',
      accentDark: '#4338CA',
      accentTint: '#EEF2FF',
      component: () => null,
    });

    expect(moduleRegistry.getAll().map((m) => m.id)).toEqual([
      'alphabet',
      'numbers',
      'calculator',
      'colors',
      'shapes',
      'animals',
      'stories',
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
      'animals',
    ]);
    expect(moduleRegistry.getAll({ includeDisabled: true })).toHaveLength(6);
  });
});
