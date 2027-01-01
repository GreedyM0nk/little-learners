import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatExpression, type CalculatorState } from '../engine';
import { RESULT_POP_VARIANTS } from '@/core/animation/presets';
import { CountingObjects } from './CountingObjects';
import { CelebrateBurst } from '@/shared/components/CelebrateBurst';
import { GentleEncouragement } from '@/shared/components/GentleEncouragement';

interface CalculatorDisplayProps {
  state: CalculatorState;
  showCountingObjects: boolean;
  celebrateKey: number;
  feedbackMessage: string | null;
  countingSymbol: { id: string; label: string; singularLabel?: string; color: string };
  numerals?: readonly string[];
  reducedMotion?: boolean;
  onReplayResult: () => void;
}

export function CalculatorDisplay({
  state,
  showCountingObjects,
  celebrateKey,
  feedbackMessage,
  countingSymbol,
  numerals,
  reducedMotion = false,
  onReplayResult,
}: CalculatorDisplayProps) {
  const { t } = useTranslation();
  const expression = formatExpression(state, numerals);
  const activeCount =
    state.result !== null
      ? state.result
      : state.secondOperand !== null
        ? state.secondOperand
        : state.firstOperand;
  const countLabel =
    activeCount === 1 && countingSymbol.singularLabel
      ? countingSymbol.singularLabel
      : countingSymbol.label;

  return (
    <div
      className="relative overflow-hidden rounded-[1.75rem] border-4 border-[var(--ll-secondary)] bg-white p-3.5 sm:rounded-[2rem] sm:p-4"
      style={{
        boxShadow: '0 8px 0 var(--ll-secondary-dark), 0 14px 26px -14px rgba(42, 45, 67, 0.2)',
      }}
    >
      <CelebrateBurst triggerKey={celebrateKey} reducedMotion={reducedMotion} />

      <div className="flex min-h-14 items-center justify-between gap-3 sm:min-h-16">
        <div
          className="flex-1 overflow-x-auto font-display text-3xl font-extrabold tracking-tight text-[var(--ll-ink)] sm:text-5xl"
          data-testid="calculator-display"
          aria-live="polite"
        >
          {expression ? (
            state.result !== null ? (
              <motion.span
                key={`eq-${expression}`}
                variants={RESULT_POP_VARIANTS}
                initial="initial"
                animate="animate"
                className="inline-block"
              >
                {expression}
              </motion.span>
            ) : (
              expression
            )
          ) : (
            <span className="text-2xl text-[var(--ll-ink-muted)] sm:text-3xl">
              {t('calculator.emptyPrompt')}
            </span>
          )}
        </div>

        {state.result !== null && (
          <button
            type="button"
            onClick={onReplayResult}
            data-testid="calc-replay-result"
            aria-label={t('calculator.sayResult')}
            className="toy-press flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--ll-mint)] text-white cursor-pointer"
            style={{ boxShadow: '0 5px 0 var(--ll-mint-dark)' }}
          >
            <Volume2 className="h-7 w-7" aria-hidden="true" />
          </button>
        )}
      </div>

      {feedbackMessage && (
        <div className="mt-3">
          <GentleEncouragement
            message={feedbackMessage}
            tone="encourage"
            testId="calculator-feedback"
          />
        </div>
      )}

      {showCountingObjects && activeCount !== null && (
        <div className="mt-3.5">
          <CountingObjects
            count={activeCount}
            label={countLabel}
            symbolId={countingSymbol.id}
            color={countingSymbol.color}
          />
        </div>
      )}
    </div>
  );
}
