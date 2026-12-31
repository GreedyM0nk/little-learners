import type { LucideIcon } from 'lucide-react';
import { audioService } from '@/core/audio/audioService';

export interface ModeTabOption<T extends string> {
  id: T;
  label: string;
  icon: LucideIcon;
  activeColor?: string;
  testId?: string;
}

interface ModeTabsProps<T extends string> {
  ariaLabel: string;
  activeId: T;
  options: ModeTabOption<T>[];
  onChange: (id: T) => void;
}

export function ModeTabs<T extends string>({
  ariaLabel,
  activeId,
  options,
  onChange,
}: ModeTabsProps<T>) {
  return (
    <div
      className="inline-flex flex-wrap items-center gap-1 rounded-2xl border-2 border-[var(--ll-border)] bg-[var(--ll-surface)] p-1"
      role="group"
      aria-label={ariaLabel}
    >
      {options.map((opt) => {
        const active = opt.id === activeId;
        const Icon = opt.icon;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => {
              audioService.playUiTap();
              onChange(opt.id);
            }}
            aria-pressed={active}
            data-testid={opt.testId}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 font-display text-xs font-bold cursor-pointer transition-colors sm:px-4 sm:text-sm"
            style={{
              backgroundColor: active ? opt.activeColor ?? 'var(--ll-primary)' : 'transparent',
              color: active ? '#ffffff' : 'var(--ll-ink-muted)',
            }}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
