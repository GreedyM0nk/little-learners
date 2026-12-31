import {
  Apple,
  Carrot,
  Cat,
  Cloud,
  Cookie,
  Diamond,
  Flower2,
  Fish,
  Heart,
  Leaf,
  Moon,
  Sparkles,
  Sun,
  Truck,
  Waves,
  Circle,
  Milk,
} from 'lucide-react';
import type { ColorAssociatedObject, ColorEntry } from '@/languages/types';

/**
 * Friendly icon representing a familiar object associated with a color,
 * ensuring color is never the sole means of distinguishing options.
 */
export function ColorObjectIcon({
  icon,
  color,
  size = 22,
  className = '',
}: {
  icon: ColorAssociatedObject['icon'];
  color: string;
  size?: number;
  className?: string;
}) {
  const props = {
    style: { width: size, height: size, color },
    'aria-hidden': true as const,
    className,
  };

  switch (icon) {
    case 'apple':
      return <Apple {...props} />;
    case 'truck':
      return <Truck {...props} />;
    case 'whale':
      return <Fish {...props} />;
    case 'sky':
      return <Waves {...props} />;
    case 'leaf':
    case 'frog':
      return <Leaf {...props} />;
    case 'sun':
    case 'banana':
      return <Sun {...props} />;
    case 'orange':
      return <Circle {...props} style={{ ...props.style, fill: color }} />;
    case 'carrot':
      return <Carrot {...props} />;
    case 'grapes':
    case 'plum':
      return <Sparkles {...props} />;
    case 'flower':
    case 'flamingo':
      return <Flower2 {...props} />;
    case 'cat':
      return <Cat {...props} />;
    case 'night':
      return <Moon {...props} />;
    case 'cloud':
      return <Cloud {...props} />;
    case 'milk':
      return <Milk {...props} />;
    case 'bear':
      return <Heart {...props} style={{ ...props.style, fill: color }} />;
    case 'cookie':
    default:
      return <Cookie {...props} />;
  }
}

/** Subtle non-color symbol badge placed on each color swatch for accessibility. */
export function ColorPatternMark({
  pattern,
  color,
}: {
  pattern: ColorEntry['patternHint'];
  color: string;
}) {
  const props = { style: { width: 16, height: 16, color }, 'aria-hidden': true as const };
  switch (pattern) {
    case 'hearts':
      return <Heart {...props} />;
    case 'waves':
      return <Waves {...props} />;
    case 'stars':
      return <Sparkles {...props} />;
    case 'diamonds':
      return <Diamond {...props} />;
    case 'clouds':
      return <Cloud {...props} />;
    case 'dots':
    case 'stripes':
    case 'rings':
    case 'grid':
    case 'zigzag':
    default:
      return <Circle {...props} />;
  }
}
