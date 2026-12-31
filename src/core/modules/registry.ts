import type { LearningModuleDefinition } from './types';

class ModuleRegistry {
  private modules = new Map<string, LearningModuleDefinition>();

  register(definition: LearningModuleDefinition): void {
    this.modules.set(definition.id, {
      enabled: true,
      ...definition,
    });
  }

  unregister(id: string): void {
    this.modules.delete(id);
  }

  get(id: string): LearningModuleDefinition | undefined {
    return this.modules.get(id);
  }

  getAll(options?: { includeDisabled?: boolean }): LearningModuleDefinition[] {
    return Array.from(this.modules.values())
      .filter((mod) => options?.includeDisabled || mod.enabled !== false)
      .sort((a, b) => a.order - b.order);
  }

  clear(): void {
    this.modules.clear();
  }
}

export const moduleRegistry = new ModuleRegistry();
