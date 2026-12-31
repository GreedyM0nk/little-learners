import { moduleRegistry } from './registry';
import { alphabetModule } from '@/modules/alphabet';
import { numbersModule } from '@/modules/numbers';
import { calculatorModule } from '@/modules/calculator';
import { colorsModule } from '@/modules/colors';
import { shapesModule } from '@/modules/shapes';
import { animalsModule } from '@/modules/animals';

/**
 * Registers all built-in learning modules.
 * To add a new learning module, create `src/modules/<your-module>/index.ts`
 * and register it here — routes, home launcher tiles, navigation, and parent
 * enable/disable settings update automatically.
 */
export function registerBuiltInModules(): void {
  moduleRegistry.register(alphabetModule);
  moduleRegistry.register(numbersModule);
  moduleRegistry.register(calculatorModule);
  moduleRegistry.register(colorsModule);
  moduleRegistry.register(shapesModule);
  moduleRegistry.register(animalsModule);
}
