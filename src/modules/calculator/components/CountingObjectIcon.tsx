import { Circle, Flower2, Heart, Star } from 'lucide-react';

interface CountingObjectIconProps {
  symbolId: string;
  color: string;
  size?: number;
  className?: string;
}

/**
 * Crisp, self-contained inline icons for configurable counting objects.
 * Supports fruits (apple), toys (ball), animals (duck), shapes (star, heart, circle),
 * and nature (flower) with zero external image dependencies.
 */
export function CountingObjectIcon({
  symbolId,
  color,
  size = 26,
  className = '',
}: CountingObjectIconProps) {
  if (symbolId === 'apple') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <path
          d="M18 9 C18 5 20.5 3.5 23 3"
          stroke="#6B4423"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path d="M19 7 C23 2.5 29 4 28 8.5 C24.5 10.5 21 9.5 19 7Z" fill="#22C55E" />
        <path
          d="M18 11 C12.5 7 5 11.5 6 20.5 C7 29 13 33 18 30.8 C23 33 29 29 30 20.5 C31 11.5 23.5 7 18 11Z"
          fill={color}
        />
        <ellipse cx="12.2" cy="17.5" rx="2.2" ry="4" transform="rotate(-18 12.2 17.5)" fill="#fff" opacity="0.35" />
      </svg>
    );
  }

  if (symbolId === 'ball') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <circle cx="18" cy="18" r="14" fill={color} />
        <path d="M6 15 C12 10 24 10 30 15" stroke="#fff" strokeWidth="2.5" opacity="0.7" />
        <path d="M6 22 C12 27 24 27 30 22" stroke="#FFD166" strokeWidth="2.5" opacity="0.85" />
        <circle cx="13" cy="12" r="3" fill="#fff" opacity="0.45" />
      </svg>
    );
  }

  if (symbolId === 'duck') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <ellipse cx="20" cy="24" rx="11" ry="8" fill={color} />
        <circle cx="14" cy="13" r="7" fill={color} />
        <path d="M7.5 14 Q3.5 15.5 7.5 17.5 Q10 16.5 9.5 14.5Z" fill="#FF8C42" />
        <circle cx="12.5" cy="12" r="1.4" fill="#2A2D43" />
        <path d="M14 23 Q19 27 25 23" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  const lucideProps = {
    style: { color, fill: color, width: size, height: size },
    'aria-hidden': true as const,
    className,
  };

  switch (symbolId) {
    case 'heart':
      return <Heart {...lucideProps} />;
    case 'circle':
      return <Circle {...lucideProps} />;
    case 'flower':
      return <Flower2 {...lucideProps} />;
    case 'star':
    default:
      return <Star {...lucideProps} />;
  }
}
