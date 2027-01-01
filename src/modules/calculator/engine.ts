import type { DifficultyLevel } from '@/core/storage/preferences';

export type CalculatorOperator = '+' | '-';

export type CalculatorEvent =
  | { type: 'none' }
  | { type: 'number_entered'; value: number }
  | { type: 'operator_set'; operator: CalculatorOperator }
  | { type: 'evaluated'; first: number; operator: CalculatorOperator; second: number; result: number }
  | { type: 'negative_blocked'; first: number; second: number }
  | { type: 'max_exceeded'; maxResult: number }
  | { type: 'backspace' }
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

export interface VisualEquationParts {
  first: number;
  operator: CalculatorOperator;
  second: number | null;
  result: number | null;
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

/** Rules dedicated to Visual Counting Mode (results strictly between 0 and 10). */
export const VISUAL_COUNTING_RULES: CalculatorRules = {
  minOperand: 0,
  maxOperand: 10,
  maxResult: 10,
  allowNegative: false,
};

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
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return state;
  }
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
    const result = state.firstOperand;
    if (result > rules.maxResult) {
      return {
        ...state,
        result: null,
        lastEvent: { type: 'max_exceeded', maxResult: rules.maxResult },
      };
    }
    return {
      ...state,
      result,
      lastEvent: {
        type: 'evaluated',
        first: state.firstOperand,
        operator: '+',
        second: 0,
        result,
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

/** Safely removes the most recently entered part of the expression without invalid states. */
export function backspaceCalculator(state: CalculatorState): CalculatorState {
  if (state.result !== null) {
    return {
      ...state,
      result: null,
      lastEvent: { type: 'backspace' },
    };
  }
  if (state.secondOperand !== null) {
    return {
      ...state,
      secondOperand: null,
      lastEvent: { type: 'backspace' },
    };
  }
  if (state.operator !== null) {
    return {
      ...state,
      operator: null,
      lastEvent: { type: 'backspace' },
    };
  }
  if (state.firstOperand !== null) {
    return {
      ...state,
      firstOperand: null,
      lastEvent: { type: 'backspace' },
    };
  }
  return state;
}

export function clearCalculator(): CalculatorState {
  return {
    ...createInitialCalculatorState(),
    lastEvent: { type: 'cleared' },
  };
}

/**
 * Separates calculation logic from visual rendering by returning normalized
 * non-negative visual parts (0–10) for Visual Counting Mode.
 */
export function getVisualEquationParts(state: CalculatorState): VisualEquationParts | null {
  if (state.firstOperand === null || state.firstOperand < 0 || state.firstOperand > 10) {
    return null;
  }
  const second =
    state.secondOperand !== null && state.secondOperand >= 0 && state.secondOperand <= 10
      ? state.secondOperand
      : null;
  const result =
    state.result !== null && state.result >= 0 && state.result <= 10 ? state.result : null;

  return {
    first: state.firstOperand,
    operator: state.operator ?? '+',
    second,
    result,
  };
}

function formatDigits(value: number, numerals?: readonly string[]): string {
  const raw = String(value);
  if (!numerals || numerals.length !== 10) return raw;
  return raw.replace(/\d/g, (ch) => numerals[Number(ch)] ?? ch);
}

export function formatExpression(state: CalculatorState, numerals?: readonly string[]): string {
  if (state.firstOperand === null) return '';
  const first = formatDigits(state.firstOperand, numerals);
  if (state.operator === null) return first;
  const opGlyph = state.operator === '-' ? '−' : '+';
  if (state.secondOperand === null) return `${first} ${opGlyph}`;
  const second = formatDigits(state.secondOperand, numerals);
  if (state.result === null) return `${first} ${opGlyph} ${second}`;
  return `${first} ${opGlyph} ${second} = ${formatDigits(state.result, numerals)}`;
}
