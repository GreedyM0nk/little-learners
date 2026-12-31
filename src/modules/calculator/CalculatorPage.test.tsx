import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '@/app/AppContext';
import { CalculatorPage } from './CalculatorPage';

function renderCalc() {
  return render(
    <AppProvider>
      <MemoryRouter>
        <CalculatorPage />
      </MemoryRouter>
    </AppProvider>
  );
}

describe('CalculatorPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('computes 3 + 4 = 7 and shows counting objects', () => {
    renderCalc();
    fireEvent.click(screen.getByTestId('calc-num-3'));
    fireEvent.click(screen.getByTestId('calc-add'));
    fireEvent.click(screen.getByTestId('calc-num-4'));
    fireEvent.click(screen.getByTestId('calc-equals'));

    expect(screen.getByTestId('calculator-display')).toHaveTextContent('3 + 4 = 7');
    expect(screen.getByTestId('counting-objects')).toBeInTheDocument();
  });

  it('blocks negative results in toddler mode and displays a friendly hint', () => {
    renderCalc();
    fireEvent.click(screen.getByTestId('calc-num-2'));
    fireEvent.click(screen.getByTestId('calc-sub'));
    fireEvent.click(screen.getByTestId('calc-num-5'));
    fireEvent.click(screen.getByTestId('calc-equals'));

    expect(screen.getByTestId('calculator-feedback')).toBeInTheDocument();
    expect(screen.getByTestId('calculator-display')).toHaveTextContent('2 −');
  });

  it('clears the calculator when tapping Clear', () => {
    renderCalc();
    fireEvent.click(screen.getByTestId('calc-num-6'));
    fireEvent.click(screen.getByTestId('calc-clear'));
    expect(screen.getByTestId('calculator-display')).toHaveTextContent('Tap a number!');
  });
});
