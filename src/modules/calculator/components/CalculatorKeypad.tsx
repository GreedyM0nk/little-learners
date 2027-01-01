import { Delete, Equal, Minus, Plus, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { CalculatorOperator } from '../engine';
import { BigButton } from '@/shared/components/BigButton';

const NUMBER_PALETTE: Record<number, { bg: string; dark: string }> = {
  0: { bg: '#64748B', dark: '#475569' },
  1: { bg: '#FF6B6B', dark: '#D94343' },
  2: { bg: '#FF9F1C', dark: '#CC7600' },
  3: { bg: '#F4B400', dark: '#BC8900' },
  4: { bg: '#22C55E', dark: '#15803D' },
  5: { bg: '#14B8A6', dark: '#0F766E' },
  6: { bg: '#0EA5E9', dark: '#0369A1' },
  7: { bg: '#3B82F6', dark: '#1D4ED8' },
  8: { bg: '#8B7CFF', dark: '#5B4CD1' },
  9: { bg: '#EC4899', dark: '#BE185D' },
  10: { bg: '#F97316', dark: '#C2410C' },
};

interface CalculatorKeypadProps {
  activeOperator: CalculatorOperator | null;
  numerals?: readonly string[];
  onNumber: (value: number) => void;
  onOperator: (operator: CalculatorOperator) => void;
  onEquals: () => void;
  onClear: () => void;
  onBackspace: () => void;
}

function fmtDigit(value: number, numerals?: readonly string[]): string {
  const raw = String(value);
  if (!numerals || numerals.length !== 10) return raw;
  return raw.replace(/\d/g, (ch) => numerals[Number(ch)] ?? ch);
}

export function CalculatorKeypad({
  activeOperator,
  numerals,
  onNumber,
  onOperator,
  onEquals,
  onClear,
  onBackspace,
}: CalculatorKeypadProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-2.5 sm:gap-3" dir="ltr">
      {/* Numbers 1–9 */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
          const palette = NUMBER_PALETTE[num];
          const label = fmtDigit(num, numerals);
          return (
            <BigButton
              key={num}
              type="button"
              size="md"
              color={palette.bg}
              shadowColor={palette.dark}
              onClick={() => onNumber(num)}
              data-testid={`calc-num-${num}`}
              aria-label={label}
              className="min-h-14 !py-2 text-3xl sm:min-h-15 sm:text-4xl"
            >
              {label}
            </BigButton>
          );
        })}

        {/* Bottom number row: 0, 10, and Backspace */}
        <BigButton
          type="button"
          size="md"
          color={NUMBER_PALETTE[0].bg}
          shadowColor={NUMBER_PALETTE[0].dark}
          onClick={() => onNumber(0)}
          data-testid="calc-num-0"
          aria-label={fmtDigit(0, numerals)}
          className="min-h-14 !py-2 text-3xl sm:min-h-15 sm:text-4xl"
        >
          {fmtDigit(0, numerals)}
        </BigButton>
        <BigButton
          type="button"
          size="md"
          color={NUMBER_PALETTE[10].bg}
          shadowColor={NUMBER_PALETTE[10].dark}
          onClick={() => onNumber(10)}
          data-testid="calc-num-10"
          aria-label={fmtDigit(10, numerals)}
          className="min-h-14 !py-2 text-3xl sm:min-h-15 sm:text-4xl"
        >
          {fmtDigit(10, numerals)}
        </BigButton>
        <BigButton
          type="button"
          size="md"
          color="#F59E0B"
          shadowColor="#B45309"
          onClick={onBackspace}
          data-testid="calc-backspace"
          aria-label={t('calculator.backspace')}
          className="min-h-14 !py-2 sm:min-h-15"
        >
          <Delete className="h-7 w-7" aria-hidden="true" />
        </BigButton>
      </div>

      {/* Big colorful operator, equals, and clear bar */}
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
        <BigButton
          type="button"
          size="md"
          color="#2EC4B6"
          shadowColor="#158F83"
          onClick={() => onOperator('+')}
          data-testid="calc-add"
          aria-label={t('calculator.plus')}
          aria-pressed={activeOperator === '+'}
          className={`min-h-14 !py-2 sm:min-h-15 ${activeOperator === '+' ? 'ring-4 ring-white' : ''}`}
        >
          <Plus className="h-8 w-8 stroke-[3]" aria-hidden="true" />
        </BigButton>
        <BigButton
          type="button"
          size="md"
          color="#8B7CFF"
          shadowColor="#5D4ED1"
          onClick={() => onOperator('-')}
          data-testid="calc-sub"
          aria-label={t('calculator.minus')}
          aria-pressed={activeOperator === '-'}
          className={`min-h-14 !py-2 sm:min-h-15 ${activeOperator === '-' ? 'ring-4 ring-white' : ''}`}
        >
          <Minus className="h-8 w-8 stroke-[3]" aria-hidden="true" />
        </BigButton>
        <BigButton
          type="button"
          size="md"
          color="#22C55E"
          shadowColor="#15803D"
          onClick={onEquals}
          data-testid="calc-equals"
          aria-label={t('calculator.equals')}
          className="min-h-14 !py-2 sm:min-h-15"
        >
          <Equal className="h-8 w-8 stroke-[3]" aria-hidden="true" />
        </BigButton>
        <BigButton
          type="button"
          size="md"
          color="#EF4444"
          shadowColor="#B91C1C"
          onClick={onClear}
          data-testid="calc-clear"
          aria-label={t('calculator.clear')}
          className="min-h-14 !py-2 sm:min-h-15"
        >
          <RotateCcw className="h-7 w-7" aria-hidden="true" />
        </BigButton>
      </div>
    </div>
  );
}
