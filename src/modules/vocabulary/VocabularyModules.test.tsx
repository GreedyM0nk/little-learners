import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '@/app/AppContext';
import { FruitsPage } from '@/modules/fruits/FruitsPage';
import { VegetablesPage } from '@/modules/vegetables/VegetablesPage';
import { VehiclesPage } from '@/modules/vehicles/VehiclesPage';
import { ObjectsPage } from '@/modules/objects/ObjectsPage';

const CASES = [
  { name: 'Fruits', id: 'fruits', Component: FruitsPage, count: 8 },
  { name: 'Vegetables', id: 'vegetables', Component: VegetablesPage, count: 8 },
  { name: 'Vehicles', id: 'vehicles', Component: VehiclesPage, count: 8 },
  { name: 'Everyday Objects', id: 'objects', Component: ObjectsPage, count: 8 },
];

describe('Reusable Vocabulary Modules', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  for (const { name, id, Component, count } of CASES) {
    it(`${name} supports Explore, Listen, Match Name, and Quiz activities`, () => {
      render(
        <AppProvider>
          <MemoryRouter>
            <Component />
          </MemoryRouter>
        </AppProvider>
      );

      expect(screen.getAllByRole('listitem')).toHaveLength(count);

      fireEvent.click(screen.getByTestId(`${id}-mode-listen`));
      expect(screen.getByTestId(`${id}-listen`)).toBeInTheDocument();

      fireEvent.click(screen.getByTestId(`${id}-mode-match-name`));
      expect(screen.getByTestId(`${id}-match-name`)).toBeInTheDocument();

      fireEvent.click(screen.getByTestId(`${id}-mode-quiz`));
      expect(screen.getByTestId(`${id}-quiz`)).toBeInTheDocument();

      const right = screen
        .getAllByTestId(new RegExp(`^${id}-option-`))
        .find((el) => el.getAttribute('data-correct') === 'true')!;
      fireEvent.click(right);
      expect(screen.getByTestId(`${id}-feedback`)).toHaveTextContent(/Yay/i);
    });
  }
});
