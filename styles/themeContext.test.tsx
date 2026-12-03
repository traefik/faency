import { act, render, screen } from '@testing-library/react';
import React from 'react';

import { FaencyProvider, PrimaryColor, useFaencyTheme } from './themeContext';

const mockSystemTheme = (dark: boolean) => {
  const listeners = new Set<() => void>();
  const query = {
    matches: dark,
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  };
  window.matchMedia = jest.fn(() => query) as unknown as typeof window.matchMedia;

  return (next: boolean) => {
    query.matches = next;
    listeners.forEach((fn) => fn());
  };
};

const renders: unknown[] = [];

const Probe = () => {
  const theme = useFaencyTheme();
  renders.push(theme);
  return (
    <>
      <span data-testid="theme">{`${theme.resolvedTheme} ${theme.primaryColor}`}</span>
      <button onClick={() => theme.setPrimaryColor('red')}>red</button>
    </>
  );
};

const MemoProbe = React.memo(Probe);

describe('FaencyProvider', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    renders.length = 0;
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('renders without matchMedia, as in jsdom', () => {
    // @ts-expect-error jsdom has no matchMedia.
    delete window.matchMedia;

    expect(() =>
      render(
        <FaencyProvider>
          <span />
        </FaencyProvider>,
      ),
    ).not.toThrow();
  });

  it('follows the system theme and its changes', () => {
    const setSystemDark = mockSystemTheme(true);
    render(
      <FaencyProvider>
        <Probe />
      </FaencyProvider>,
    );
    expect(screen.getByTestId('theme')).toHaveTextContent('dark blue');

    act(() => setSystemDark(false));
    expect(screen.getByTestId('theme')).toHaveTextContent('light blue');
  });

  it('lets forcedTheme override the system theme', () => {
    mockSystemTheme(true);
    render(
      <FaencyProvider forcedTheme="light">
        <Probe />
      </FaencyProvider>,
    );
    expect(screen.getByTestId('theme')).toHaveTextContent('light');
  });

  it('applies a new primaryColor prop over the color set with setPrimaryColor', () => {
    mockSystemTheme(false);
    const App = ({ color }: { color: PrimaryColor }) => (
      <FaencyProvider primaryColor={color}>
        <Probe />
      </FaencyProvider>
    );
    const { rerender } = render(<App color="blue" />);

    act(() => screen.getByText('red').click());
    expect(screen.getByTestId('theme')).toHaveTextContent('light red');

    rerender(<App color="green" />);
    expect(screen.getByTestId('theme')).toHaveTextContent('light green');
  });

  it('keeps the context value stable when the parent re-renders', () => {
    mockSystemTheme(false);
    const { rerender } = render(
      <FaencyProvider>
        <MemoProbe />
      </FaencyProvider>,
    );
    rerender(
      <FaencyProvider>
        <MemoProbe />
      </FaencyProvider>,
    );
    expect(renders).toHaveLength(1);
  });
});
