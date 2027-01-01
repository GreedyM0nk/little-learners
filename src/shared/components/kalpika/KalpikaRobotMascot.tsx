interface KalpikaRobotMascotProps {
  size?: number;
  className?: string;
}

/**
 * Original scalable vector robot mascot inspired by the Kalpika world:
 * soft sky-blue body, glowing sunshine antenna, warm smile, and 3 play buttons.
 */
export function KalpikaRobotMascot({ size = 56, className = '' }: KalpikaRobotMascotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Soft glow behind antenna */}
      <circle cx="48" cy="14" r="10" fill="#FFC94A" fillOpacity="0.28" />
      {/* Antenna stem & glowing sunshine bulb */}
      <rect x="45.5" y="17" width="5" height="12" rx="2.5" fill="#4B9AA6" />
      <circle cx="48" cy="14" r="6.5" fill="#FFC94A" stroke="#D99714" strokeWidth="2" />
      <circle cx="45.8" cy="12" r="2" fill="#FFF5D9" />

      {/* Left & right rounded ear pods */}
      <rect x="11" y="40" width="11" height="20" rx="5.5" fill="#83C9D3" stroke="#34365F" strokeWidth="3" />
      <rect x="74" y="40" width="11" height="20" rx="5.5" fill="#83C9D3" stroke="#34365F" strokeWidth="3" />

      {/* Friendly rounded head */}
      <rect
        x="18"
        y="26"
        width="60"
        height="46"
        rx="20"
        fill="#CFEBF2"
        stroke="#34365F"
        strokeWidth="3.2"
      />
      {/* Top highlight band */}
      <path d="M30 33.5C36 30 60 30 66 33.5" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />

      {/* Soft cream-white face visor */}
      <rect
        x="26"
        y="36"
        width="44"
        height="27"
        rx="13"
        fill="#FFFFFF"
        stroke="#83C9D3"
        strokeWidth="2.5"
      />

      {/* Expressive eyes with twinkling highlights */}
      <ellipse cx="38.5" cy="47.5" rx="5" ry="6" fill="#34365F" />
      <ellipse cx="57.5" cy="47.5" rx="5" ry="6" fill="#34365F" />
      <circle cx="40.3" cy="45.2" r="2" fill="#FFFFFF" />
      <circle cx="59.3" cy="45.2" r="2" fill="#FFFFFF" />
      <circle cx="37" cy="49.5" r="1" fill="#8ED8C7" />
      <circle cx="56" cy="49.5" r="1" fill="#8ED8C7" />

      {/* Warm rosy cheeks */}
      <ellipse cx="31.5" cy="54.5" rx="3.4" ry="2" fill="#F28B70" fillOpacity="0.55" />
      <ellipse cx="64.5" cy="54.5" rx="3.4" ry="2" fill="#F28B70" fillOpacity="0.55" />

      {/* Friendly smile */}
      <path d="M43 54.5C45.3 57.5 50.7 57.5 53 54.5" stroke="#34365F" strokeWidth="2.8" strokeLinecap="round" />

      {/* Compact body badge with 3 playful buttons */}
      <rect
        x="30"
        y="71"
        width="36"
        height="16"
        rx="8"
        fill="#83C9D3"
        stroke="#34365F"
        strokeWidth="3"
      />
      <circle cx="39" cy="79" r="3" fill="#F28B70" stroke="#34365F" strokeWidth="1.4" />
      <circle cx="48" cy="79" r="3" fill="#FFC94A" stroke="#34365F" strokeWidth="1.4" />
      <circle cx="57" cy="79" r="3" fill="#8ED8C7" stroke="#34365F" strokeWidth="1.4" />
    </svg>
  );
}
