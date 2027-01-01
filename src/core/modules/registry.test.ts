import { describe, expect, it, beforeEach } from 'vitest';
import { BookOpen } from 'lucide-react';
import { moduleRegistry } from './registry';
import { registerBuiltInModules } from './registerBuiltIns';

describe('ModuleRegistry', () => {
  beforeEach(() => {
    moduleRegistry.clear();
  });

  it('registers all 11 built-in modules in order', () => {
    registerBuiltInModules();
    const ids = moduleRegistry.getAll().map((m) => m.id);
    expect(ids).toEqual([
      'alphabet',
      'numbers',
      'calculator',
      'colors',
      'shapes',
      'animals',
      'fruits',
      'vegetables',
      'vehicles',
      'objects',
      'stories',
    ]);
  });

  it('allows dynamically registering a new module without modifying core code', () => {
    registerBuiltInModules();
    moduleRegistry.register({
      id: 'music',
      route: '/music',
      order: 12,
      titleKey: 'modules.music.title',
      shortTitleKey: 'modules.music.short',
      descriptionKey: 'modules.music.desc',
      icon: BookOpen,
      accentColor: '#6366F1',
      accentDark: '#4338CA',
      accentTint: '#EEF2FF',
      component: () => null,
    });

    expect(moduleRegistry.getAll()).toHaveLength(12);
    expect(moduleRegistry.getAll()[11].id).toBe('music');
  });

  it('hides disabled modules by default', () => {
    registerBuiltInModules();
    moduleRegistry.register({
      ...moduleRegistry.get('alphabet')!,
      enabled: false,
    });
    expect(moduleRegistry.getAll()).toHaveLength(10);
    expect(moduleRegistry.getAll({ includeDisabled: true })).toHaveLength(11);
  });
});
