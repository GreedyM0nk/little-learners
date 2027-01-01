interface KalpikaCloudMascotProps {
  width?: number;
  className?: string;
}

/**
 * Friendly smiling lavender-white cloud motif with gentle sparkles.
 */
export function KalpikaCloudMascot({ width = 108, className = '' }: KalpikaCloudMascotProps) {
  return (
    <svg
      width={width}
      height={Math.round(width * 0.72)}
      viewBox="0 0 120 86"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Twinkling sparkles around cloud */}
      <path d="M18 22L20 16L22 22L28 24L22 26L20 32L18 26L12 24L18 22Z" fill="#FFC94A" />
      <circle cx="104" cy="20" r="3" fill="#8E83C8" fillOpacity="0.6" />
      <circle cx="102" cy="64" r="2.5" fill="#FFC94A" />

      {/* Fluffy cloud silhouette */}
      <path
        d="M32 68C20.4 68 11 59.6 11 49.2C11 40.3 18 32.8 27.4 30.9C30.4 19.6 41.3 11.2 54.4 11.2C65.8 11.2 75.6 17.6 79.8 26.8C81.8 26.3 84 26 86.2 26C98.8 26 109 35.4 109 47C109 58.6 98.8 68 86.2 68H32Z"
        fill="#FFFFFF"
        stroke="#DDD5F3"
        strokeWidth="3"
      />
      <path
        d="M30 62C22 61 17 55 18 47.5C21 55.5 29 59.5 41 59.5H83C93 59.5 100 54.5 103 48.5C102 58.5 93 64 82 64H30V62Z"
        fill="#F0EAFB"
      />
      {/* Smiling lavender eyes */}
      <ellipse cx="48" cy="44" rx="4.2" ry="5" fill="#8E83C8" />
      <ellipse cx="72" cy="44" rx="4.2" ry="5" fill="#8E83C8" />
      <circle cx="49.5" cy="42.3" r="1.7" fill="#FFFFFF" />
      <circle cx="73.5" cy="42.3" r="1.7" fill="#FFFFFF" />
      {/* Rosy cheeks */}
      <ellipse cx="39.5" cy="50" rx="4" ry="2.2" fill="#F28B70" fillOpacity="0.45" />
      <ellipse cx="80.5" cy="50" rx="4" ry="2.2" fill="#F28B70" fillOpacity="0.45" />
      {/* Happy tiny smile */}
      <path d="M55 50.5C57.5 53.5 62.5 53.5 65 50.5" stroke="#5A5D82" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
