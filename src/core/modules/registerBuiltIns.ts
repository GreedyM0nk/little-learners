import { moduleRegistry } from './registry';
import { alphabetModule } from '@/modules/alphabet';
import { calculatorModule } from '@/modules/calculator';

/**
 * Registers all built-in learning modules.
 * To add a new learning module, create `src/modules/<your-module>/index.ts`
 * and register it here — routes, home launcher tiles, and navigation update automatically.
 */
export function registerBuiltInModules(): void {
  moduleRegistry.register(alphabetModule);
  moduleRegistry.register(calculatorModule);
}
