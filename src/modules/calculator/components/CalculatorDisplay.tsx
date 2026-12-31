import { Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatExpression, type CalculatorState } from '../engine';
import { CountingObjects } from './CountingObjects';
import { CelebrateBurst } from '@/shared/components/CelebrateBurst';

interface CalculatorDisplayProps {
  state: CalculatorState;
  showCountingObjects: boolean;
  celebrateKey: number;
  feedbackMessage: string | null;
  countingSymbol: { id: string; label: string; color: string };
  onReplayResult: () => void;
}

export function CalculatorDisplay({
  state,
  showCountingObjects,
  celebrateKey,
  feedbackMessage,
  countingSymbol,
  onReplayResult,
}: CalculatorDisplayProps) {
  const { t } = useTranslation();
  const expression = formatExpression(state);
  const activeCount =
    state.result !== null
      ? state.result
      : state.secondOperand !== null
        ? state.secondOperand
        : state.firstOperand;

  return (
    <div
      className="relative overflow-hidden rounded-[1.75rem] border-4 border-[var(--ll-secondary)] bg-white p-3.5 sm:rounded-[2rem] sm:p-4"
      style={{
        boxShadow: '0 8px 0 var(--ll-secondary-dark), 0 14px 26px -14px rgba(42, 45, 67, 0.2)',
      }}
    >
      <CelebrateBurst triggerKey={celebrateKey} />

      <div className="flex min-h-14 items-center justify-between gap-3 sm:min-h-16">
        <div
          className="flex-1 overflow-x-auto font-display text-3xl font-extrabold tracking-tight text-[var(--ll-ink)] sm:text-5xl"
          data-testid="calculator-display"
          aria-live="polite"
        >
          {expression || (
            <span className="text-2xl text-[var(--ll-ink-muted)] sm:text-3xl">
              {t('calculator.emptyPrompt')}
            </span>
          )}
        </div>

        {state.result !== null && (
          <button
            type="button"
            onClick={onReplayResult}
            aria-label={t('calculator.sayResult')}
            className="toy-press flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--ll-mint)] text-white cursor-pointer"
            style={{ boxShadow: '0 5px 0 var(--ll-mint-dark)' }}
          >
            <Volume2 className="h-7 w-7" aria-hidden="true" />
          </button>
        )}
      </div>

      {feedbackMessage && (
        <div
          role="status"
          data-testid="calculator-feedback"
          className="mt-3 rounded-2xl bg-[#FFF3CD] px-4 py-2.5 text-center font-display text-base font-bold text-[#7A5200] sm:text-lg"
        >
          {feedbackMessage}
        </div>
      )}

      {showCountingObjects && activeCount !== null && (
        <div className="mt-4">
          <CountingObjects
            count={activeCount}
            label={countingSymbol.label}
            symbolId={countingSymbol.id}
            color={countingSymbol.color}
          />
        </div>
      )}
    </div>
  );
}
