import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { audioService } from '@/core/audio/audioService';

interface LanguageSelectorProps {
  compact?: boolean;
  className?: string;
}

/**
 * Child-friendly visual language selector showing native names
 * (English · বাংলা · हिन्दी) with large tap targets and proper `lang` attributes.
 * Parents can restrict which languages appear here inside Parent Settings.
 */
export function LanguageSelector({ compact = false, className = '' }: LanguageSelectorProps) {
  const { t } = useTranslation();
  const { activeLanguage, enabledLanguageMetadata, selectLanguage, isLoadingLanguage } = useApp();

  if (enabledLanguageMetadata.length <= 1) return null;

  return (
    <div
      role="group"
      aria-label={t('app.languageSelectorLabel')}
      data-testid={compact ? 'header-language-selector' : 'home-language-selector'}
      className={`inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-3xl border-2 border-[var(--ll-border)] bg-[var(--ll-surface)] p-1 shadow-xs sm:gap-1.5 sm:rounded-full ${className}`}
    >
      {!compact && (
        <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--ll-surface-soft)] text-[var(--ll-primary-dark)] sm:inline-flex" aria-hidden="true">
          <Globe className="h-4 w-4" />
        </span>
      )}
      {enabledLanguageMetadata.map((meta) => {
        const active = activeLanguage.code === meta.code;
        return (
          <button
            key={meta.code}
            type="button"
            lang={meta.code}
            disabled={isLoadingLanguage}
            aria-pressed={active}
            data-testid={`${compact ? 'header-' : ''}lang-btn-${meta.code}`}
            onClick={() => {
              audioService.playUiTap();
              void selectLanguage(meta.code);
            }}
            className={`toy-press inline-flex items-center justify-center rounded-full font-extrabold cursor-pointer transition-colors disabled:opacity-60 ${
              compact ? 'min-h-10 px-3 py-1 text-sm' : 'min-h-11 px-3 py-1.5 text-sm sm:min-h-12 sm:px-5 sm:py-2 sm:text-lg'
            }`}
            style={{
              backgroundColor: active ? 'var(--ll-primary)' : 'transparent',
              color: active ? '#ffffff' : 'var(--ll-ink)',
            }}
          >
            {meta.nativeName}
          </button>
        );
      })}
    </div>
  );
}
