import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RotateCcw, ShieldCheck, Volume2, Palette, Sparkles, Check } from 'lucide-react';
import { useApp } from './AppContext';
import { THEMES } from '@/core/theme/themes';
import { audioService } from '@/core/audio/audioService';
import { PlayCard } from '@/shared/components/PlayCard';
import { BigButton } from '@/shared/components/BigButton';

function ToggleRow({
  label,
  description,
  checked,
  onChange,
  testId,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  testId?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-[var(--ll-border)] last:border-b-0">
      <div>
        <div className="font-display text-lg font-bold text-[var(--ll-ink)]">{label}</div>
        <div className="text-sm font-semibold text-[var(--ll-ink-muted)]">{description}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        data-testid={testId}
        onClick={() => onChange(!checked)}
        className="relative h-9 w-16 shrink-0 rounded-full transition-colors cursor-pointer"
        style={{
          backgroundColor: checked ? 'var(--ll-mint)' : '#CBD5E1',
        }}
      >
        <span
          className="block h-7 w-7 rounded-full bg-white shadow transition-transform"
          style={{
            transform: checked ? 'translateX(32px)' : 'translateX(4px)',
          }}
        />
      </button>
    </div>
  );
}

export function ParentSettingsPage() {
  const { t } = useTranslation();
  const {
    preferences,
    updatePreferences,
    resetPreferences,
    availableLanguages,
    activeLanguage,
    isOnline,
  } = useApp();
  const [resetMessage, setResetMessage] = useState(false);

  const handleReset = () => {
    resetPreferences();
    setResetMessage(true);
    window.setTimeout(() => setResetMessage(false), 2500);
  };

  const handleTestSound = () => {
    audioService.playSfx('success');
    void audioService.speak(t('home.greeting'), { locale: activeLanguage.locale });
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <div className="text-center sm:text-start">
        <h1 className="font-display text-3xl font-extrabold text-[var(--ll-ink)] sm:text-4xl">
          {t('settings.title')}
        </h1>
        <p className="mt-1 text-base font-semibold text-[var(--ll-ink-muted)]">
          {t('settings.subtitle')}
        </p>
      </div>

      {/* Audio & Voice */}
      <PlayCard className="p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-2 text-[var(--ll-primary-dark)]">
          <Volume2 className="h-6 w-6" aria-hidden="true" />
          <h2 className="font-display text-xl font-extrabold">{t('settings.soundSection')}</h2>
        </div>

        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between font-bold text-[var(--ll-ink)]">
            <label htmlFor="master-volume">{t('settings.volume')}</label>
            <span data-testid="volume-value">{Math.round(preferences.volume * 100)}%</span>
          </div>
          <input
            id="master-volume"
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(preferences.volume * 100)}
            onChange={(e) => updatePreferences({ volume: Number(e.target.value) / 100 })}
            className="h-3 w-full accent-[var(--ll-primary)] cursor-pointer"
          />
        </div>

        <ToggleRow
          label={t('settings.voiceLabel')}
          description={t('settings.voiceDesc')}
          checked={preferences.voiceEnabled}
          onChange={(voiceEnabled) => updatePreferences({ voiceEnabled })}
          testId="toggle-voice"
        />
        <ToggleRow
          label={t('settings.sfxLabel')}
          description={t('settings.sfxDesc')}
          checked={preferences.sfxEnabled}
          onChange={(sfxEnabled) => updatePreferences({ sfxEnabled })}
          testId="toggle-sfx"
        />

        <div className="mt-4">
          <BigButton
            type="button"
            size="sm"
            color="var(--ll-secondary)"
            shadowColor="var(--ll-secondary-dark)"
            onClick={handleTestSound}
          >
            <Volume2 className="h-5 w-5" aria-hidden="true" />
            {t('settings.testSound')}
          </BigButton>
        </div>
      </PlayCard>

      {/* Learning Options */}
      <PlayCard className="p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-2 text-[var(--ll-secondary-dark)]">
          <Sparkles className="h-6 w-6" aria-hidden="true" />
          <h2 className="font-display text-xl font-extrabold">{t('settings.learningSection')}</h2>
        </div>

        <div className="mb-4">
          <div className="mb-2 font-display text-lg font-bold text-[var(--ll-ink)]">
            {t('settings.difficulty')}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(['toddler', 'explorer'] as const).map((level) => {
              const selected = preferences.difficulty === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => {
                    updatePreferences({ difficulty: level });
                    audioService.playSfx('tap');
                  }}
                  aria-pressed={selected}
                  data-testid={`difficulty-${level}`}
                  className="toy-press rounded-2xl border-2 p-4 text-start cursor-pointer"
                  style={{
                    backgroundColor: selected ? 'var(--ll-surface-soft)' : 'var(--ll-surface)',
                    borderColor: selected ? 'var(--ll-primary)' : 'var(--ll-border)',
                    boxShadow: selected ? '0 4px 0 var(--ll-primary)' : '0 4px 0 var(--ll-border)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 font-display text-lg font-extrabold text-[var(--ll-ink)]">
                    <span>
                      {level === 'toddler' ? t('settings.toddlerMode') : t('settings.explorerMode')}
                    </span>
                    {selected && <Check className="h-5 w-5 text-[var(--ll-primary-dark)]" />}
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[var(--ll-ink-muted)]">
                    {level === 'toddler' ? t('settings.toddlerDesc') : t('settings.explorerDesc')}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <ToggleRow
          label={t('settings.showCounting')}
          description={t('settings.showCountingDesc')}
          checked={preferences.showCountingObjects}
          onChange={(showCountingObjects) => updatePreferences({ showCountingObjects })}
          testId="toggle-counting"
        />
        <ToggleRow
          label={t('settings.showBothCases')}
          description={t('settings.showBothCasesDesc')}
          checked={preferences.showBothCases}
          onChange={(showBothCases) => updatePreferences({ showBothCases })}
          testId="toggle-cases"
        />
      </PlayCard>

      {/* Language & Theme */}
      <PlayCard className="p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-2 text-[var(--ll-grape-dark)]">
          <Palette className="h-6 w-6" aria-hidden="true" />
          <h2 className="font-display text-xl font-extrabold">{t('settings.appearanceSection')}</h2>
        </div>

        <div className="mb-5">
          <label
            htmlFor="language-select"
            className="mb-2 block font-display text-lg font-bold text-[var(--ll-ink)]"
          >
            {t('settings.language')}
          </label>
          <select
            id="language-select"
            value={preferences.language}
            onChange={(e) => updatePreferences({ language: e.target.value })}
            className="w-full min-h-12 rounded-2xl border-2 border-[var(--ll-border)] bg-white px-4 text-base font-bold text-[var(--ll-ink)] cursor-pointer"
          >
            {availableLanguages.map((pack) => (
              <option key={pack.code} value={pack.code}>
                {pack.nativeName} ({pack.script.scriptName})
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="mb-2 font-display text-lg font-bold text-[var(--ll-ink)]">
            {t('settings.theme')}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {THEMES.map((theme) => {
              const active = preferences.themeId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    updatePreferences({ themeId: theme.id });
                    audioService.playSfx('tap');
                  }}
                  aria-pressed={active}
                  data-testid={`theme-${theme.id}`}
                  className="toy-press flex flex-col items-center gap-2 rounded-2xl border-2 p-3 cursor-pointer"
                  style={{
                    backgroundColor: theme.swatchBg,
                    borderColor: active ? theme.swatchPrimary : 'var(--ll-border)',
                    boxShadow: active ? `0 4px 0 ${theme.swatchPrimary}` : '0 4px 0 var(--ll-border)',
                  }}
                >
                  <span className="flex items-center -space-x-2">
                    <span
                      className="h-7 w-7 rounded-full border-2 border-white"
                      style={{ backgroundColor: theme.swatchPrimary }}
                    />
                    <span
                      className="h-7 w-7 rounded-full border-2 border-white"
                      style={{ backgroundColor: theme.swatchSecondary }}
                    />
                  </span>
                  <span className="font-display text-sm font-extrabold text-[var(--ll-ink)]">
                    {t(theme.nameKey)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </PlayCard>

      {/* Privacy & Reset */}
      <PlayCard className="p-5 sm:p-6">
        <div className="mb-2 flex items-center gap-2 text-[var(--ll-mint-dark)]">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          <h2 className="font-display text-xl font-extrabold">{t('settings.privacySection')}</h2>
        </div>
        <p className="text-sm font-semibold text-[var(--ll-ink-muted)] leading-relaxed">
          {t('settings.privacyText')}
        </p>
        <p className="mt-2 text-sm font-bold text-[var(--ll-mint-dark)]">
          {t('settings.offlineStatus')} ({isOnline ? 'Online' : t('app.offlineReady')})
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <BigButton
            type="button"
            size="sm"
            color="var(--ll-surface-soft)"
            shadowColor="var(--ll-border)"
            textColor="var(--ll-ink)"
            onClick={handleReset}
            data-testid="reset-settings"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t('settings.reset')}
          </BigButton>
          {resetMessage && (
            <span className="text-sm font-extrabold text-[var(--ll-mint-dark)]">
              {t('settings.resetDone')}
            </span>
          )}
        </div>
      </PlayCard>
    </div>
  );
}
