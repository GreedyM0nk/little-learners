import { moduleRegistry } from './registry';
import { alphabetModule } from '@/modules/alphabet';
import { numbersModule } from '@/modules/numbers';
import { calculatorModule } from '@/modules/calculator';
import { colorsModule } from '@/modules/colors';
import { shapesModule } from '@/modules/shapes';
import { animalsModule } from '@/modules/animals';
import { fruitsModule } from '@/modules/fruits';
import { vegetablesModule } from '@/modules/vegetables';
import { vehiclesModule } from '@/modules/vehicles';
import { objectsModule } from '@/modules/objects';
import { storiesModule } from '@/modules/stories';

/**
 * Registers all built-in learning modules.
 */
export function registerBuiltInModules(): void {
  moduleRegistry.register(alphabetModule);
  moduleRegistry.register(numbersModule);
  moduleRegistry.register(calculatorModule);
  moduleRegistry.register(colorsModule);
  moduleRegistry.register(shapesModule);
  moduleRegistry.register(animalsModule);
  moduleRegistry.register(fruitsModule);
  moduleRegistry.register(vegetablesModule);
  moduleRegistry.register(vehiclesModule);
  moduleRegistry.register(objectsModule);
  moduleRegistry.register(storiesModule);
}
