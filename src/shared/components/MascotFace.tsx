import { KalpikaRobotMascot } from './kalpika/KalpikaRobotMascot';

interface MascotFaceProps {
  size?: number;
  className?: string;
}

/**
 * Legacy MascotFace alias now rendered using the official Kalpika robot mascot
 * so every screen shares one consistent character identity.
 */
export function MascotFace({ size = 56, className = '' }: MascotFaceProps) {
  return <KalpikaRobotMascot size={size} className={className} />;
}
