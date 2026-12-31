import { describe, expect, it, beforeEach } from 'vitest';
import { BookOpen } from 'lucide-react';
import { moduleRegistry } from './registry';
import { registerBuiltInModules } from './registerBuiltIns';

describe('ModuleRegistry', () => {
  beforeEach(() => {
    moduleRegistry.clear();
  });

  it('registers built-in alphabet and calculator modules in order', () => {
    registerBuiltInModules();
    const ids = moduleRegistry.getAll().map((m) => m.id);
    expect(ids).toEqual(['alphabet', 'calculator']);
  });

  it('allows dynamically registering a new module without modifying core code', () => {
    registerBuiltInModules();
    moduleRegistry.register({
      id: 'colors',
      route: '/colors',
      order: 3,
      titleKey: 'modules.colors.title',
      shortTitleKey: 'modules.colors.short',
      descriptionKey: 'modules.colors.desc',
      icon: BookOpen,
      accentColor: '#FF85B3',
      accentDark: '#D45285',
      accentTint: '#FFF0F6',
      component: () => null,
    });

    expect(moduleRegistry.getAll().map((m) => m.id)).toEqual(['alphabet', 'calculator', 'colors']);
  });

  it('hides disabled modules by default', () => {
    registerBuiltInModules();
    moduleRegistry.register({
      ...moduleRegistry.get('alphabet')!,
      enabled: false,
    });
    expect(moduleRegistry.getAll().map((m) => m.id)).toEqual(['calculator']);
    expect(moduleRegistry.getAll({ includeDisabled: true }).length).toBe(2);
  });
});
