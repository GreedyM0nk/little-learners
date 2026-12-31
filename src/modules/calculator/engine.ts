import type { DifficultyLevel } from '@/core/storage/preferences';

export type CalculatorOperator = '+' | '-';

export type CalculatorEvent =
  | { type: 'none' }
  | { type: 'number_entered'; value: number }
  | { type: 'operator_set'; operator: CalculatorOperator }
  | { type: 'evaluated'; first: number; operator: CalculatorOperator; second: number; result: number }
  | { type: 'negative_blocked'; first: number; second: number }
  | { type: 'max_exceeded'; maxResult: number }
  | { type: 'cleared' };

export interface CalculatorState {
  firstOperand: number | null;
  operator: CalculatorOperator | null;
  secondOperand: number | null;
  result: number | null;
  lastEvent: CalculatorEvent;
}

export interface CalculatorRules {
  minOperand: number;
  maxOperand: number;
  maxResult: number;
  allowNegative: boolean;
}

export function getCalculatorRules(difficulty: DifficultyLevel): CalculatorRules {
  if (difficulty === 'explorer') {
    return {
      minOperand: 0,
      maxOperand: 10,
      maxResult: 20,
      allowNegative: true,
    };
  }
  return {
    minOperand: 0,
    maxOperand: 10,
    maxResult: 20,
    allowNegative: false,
  };
}

export function createInitialCalculatorState(): CalculatorState {
  return {
    firstOperand: null,
    operator: null,
    secondOperand: null,
    result: null,
    lastEvent: { type: 'none' },
  };
}

export function applyNumber(
  state: CalculatorState,
  value: number,
  rules: CalculatorRules
): CalculatorState {
  const clamped = Math.min(rules.maxOperand, Math.max(rules.minOperand, Math.trunc(value)));

  // Starting a brand-new calculation after an evaluation.
  if (state.result !== null) {
    return {
      firstOperand: clamped,
      operator: null,
      secondOperand: null,
      result: null,
      lastEvent: { type: 'number_entered', value: clamped },
    };
  }

  // Waiting for first number or updating it (single tap 0–10 buttons).
  if (state.operator === null) {
    return {
      ...state,
      firstOperand: clamped,
      lastEvent: { type: 'number_entered', value: clamped },
    };
  }

  // Setting the second number.
  return {
    ...state,
    secondOperand: clamped,
    lastEvent: { type: 'number_entered', value: clamped },
  };
}

export function applyOperator(
  state: CalculatorState,
  operator: CalculatorOperator
): CalculatorState {
  // Chain directly from the previous result if available and non-negative.
  if (state.result !== null) {
    const startValue = state.result >= 0 ? state.result : 0;
    return {
      firstOperand: startValue,
      operator,
      secondOperand: null,
      result: null,
      lastEvent: { type: 'operator_set', operator },
    };
  }

  if (state.firstOperand === null) {
    return {
      ...state,
      firstOperand: 0,
      operator,
      lastEvent: { type: 'operator_set', operator },
    };
  }

  return {
    ...state,
    operator,
    lastEvent: { type: 'operator_set', operator },
  };
}

export function evaluateCalculator(
  state: CalculatorState,
  rules: CalculatorRules
): CalculatorState {
  if (state.firstOperand === null) {
    return state;
  }

  // If no operator is chosen yet, simply echo the number as the result.
  if (state.operator === null) {
    return {
      ...state,
      result: state.firstOperand,
      lastEvent: {
        type: 'evaluated',
        first: state.firstOperand,
        operator: '+',
        second: 0,
        result: state.firstOperand,
      },
    };
  }

  const second = state.secondOperand ?? 0;
  const rawResult =
    state.operator === '+' ? state.firstOperand + second : state.firstOperand - second;

  if (rawResult < 0 && !rules.allowNegative) {
    return {
      ...state,
      secondOperand: null,
      result: null,
      lastEvent: {
        type: 'negative_blocked',
        first: state.firstOperand,
        second,
      },
    };
  }

  if (rawResult > rules.maxResult) {
    return {
      ...state,
      result: null,
      lastEvent: {
        type: 'max_exceeded',
        maxResult: rules.maxResult,
      },
    };
  }

  return {
    ...state,
    secondOperand: second,
    result: rawResult,
    lastEvent: {
      type: 'evaluated',
      first: state.firstOperand,
      operator: state.operator,
      second,
      result: rawResult,
    },
  };
}

export function clearCalculator(): CalculatorState {
  return {
    ...createInitialCalculatorState(),
    lastEvent: { type: 'cleared' },
  };
}

export function formatExpression(state: CalculatorState): string {
  if (state.firstOperand === null) return '';
  if (state.operator === null) return String(state.firstOperand);
  const opGlyph = state.operator === '-' ? '−' : '+';
  if (state.secondOperand === null) return `${state.firstOperand} ${opGlyph}`;
  if (state.result === null) return `${state.firstOperand} ${opGlyph} ${state.secondOperand}`;
  return `${state.firstOperand} ${opGlyph} ${state.secondOperand} = ${state.result}`;
}
