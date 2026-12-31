import type { ShapeKind } from '@/languages/types';

interface ShapeGraphicProps {
  shape: ShapeKind;
  color: string;
  strokeColor?: string;
  size?: number;
  className?: string;
}

/**
 * Scalable, crisp inline SVG graphics for all 8 preschool shapes.
 */
export function ShapeGraphic({
  shape,
  color,
  strokeColor = '#ffffff',
  size = 84,
  className = '',
}: ShapeGraphicProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {shape === 'circle' && (
        <circle cx="50" cy="50" r="38" fill={color} stroke={strokeColor} strokeWidth="5" />
      )}
      {shape === 'square' && (
        <rect x="16" y="16" width="68" height="68" rx="10" fill={color} stroke={strokeColor} strokeWidth="5" />
      )}
      {shape === 'triangle' && (
        <polygon
          points="50,12 88,84 12,84"
          fill={color}
          stroke={strokeColor}
          strokeWidth="5"
          strokeLinejoin="round"
        />
      )}
      {shape === 'rectangle' && (
        <rect x="8" y="26" width="84" height="48" rx="10" fill={color} stroke={strokeColor} strokeWidth="5" />
      )}
      {shape === 'oval' && (
        <ellipse cx="50" cy="50" rx="42" ry="27" fill={color} stroke={strokeColor} strokeWidth="5" />
      )}
      {shape === 'star' && (
        <polygon
          points="50,8 62,36 92,38 69,58 76,88 50,72 24,88 31,58 8,38 38,36"
          fill={color}
          stroke={strokeColor}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
      )}
      {shape === 'heart' && (
        <path
          d="M50 86 C50 86 12 62 12 36 C12 21 24 12 36 12 C44 12 48 18 50 23 C52 18 56 12 64 12 C76 12 88 21 88 36 C88 62 50 86 50 86 Z"
          fill={color}
          stroke={strokeColor}
          strokeWidth="5"
          strokeLinejoin="round"
        />
      )}
      {shape === 'diamond' && (
        <polygon
          points="50,8 88,50 50,92 12,50"
          fill={color}
          stroke={strokeColor}
          strokeWidth="5"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
