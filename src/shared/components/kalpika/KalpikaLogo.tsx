import { useTranslation } from 'react-i18next';
import { KalpikaRobotMascot } from './KalpikaRobotMascot';

interface KalpikaLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  centered?: boolean;
  showMascot?: boolean;
  className?: string;
}

/**
 * Official Kalpika brand lockup:
 *   Kalpika
 *   Console – Little Learners’
 * Works cleanly on both light and dark surfaces across Web, Android, and iOS.
 */
export function KalpikaLogo({
  variant = 'light',
  compact = false,
  centered = false,
  showMascot = true,
  className = '',
}: KalpikaLogoProps) {
  const { t } = useTranslation();
  const isDark = variant === 'dark';

  return (
    <div
      className={`inline-flex items-center gap-2.5 ${centered ? 'flex-col text-center gap-1.5' : ''} ${className}`}
    >
      {showMascot && (
        <KalpikaRobotMascot
          size={compact ? 42 : centered ? 72 : 48}
          className="shrink-0 drop-shadow-sm"
        />
      )}
      <div className={`leading-none ${centered ? 'text-center' : 'text-start'}`}>
        <span
          className={`block font-display font-extrabold tracking-wide ${
            isDark ? 'text-[#FFC94A]' : 'kp-wordmark'
          } ${compact ? 'text-xl sm:text-2xl' : centered ? 'text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl'}`}
        >
          {t('app.title')}
        </span>
        <span
          className={`mt-0.5 block font-body font-extrabold tracking-tight ${
            isDark ? 'text-[#F0EAFB]' : 'text-[var(--kp-twilight)]/80'
          } ${compact ? 'text-[10px] sm:text-xs' : centered ? 'text-sm sm:text-base' : 'text-[11px] sm:text-xs'}`}
        >
          {t('app.subtitle')}
        </span>
      </div>
    </div>
  );
}
