export function MascotFace({ size = 56, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="4" width="112" height="112" rx="32" fill="var(--ll-primary)" />
      <circle cx="60" cy="60" r="42" fill="#FFF8EB" />
      <circle cx="46" cy="54" r="6.5" fill="#2A2D43" />
      <circle cx="74" cy="54" r="6.5" fill="#2A2D43" />
      <circle cx="44" cy="52" r="2.2" fill="#fff" />
      <circle cx="72" cy="52" r="2.2" fill="#fff" />
      <circle cx="34" cy="66" r="6" fill="#FF8FA3" opacity="0.65" />
      <circle cx="86" cy="66" r="6" fill="#FF8FA3" opacity="0.65" />
      <path
        d="M46 72 Q60 85 74 72"
        stroke="#2A2D43"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
