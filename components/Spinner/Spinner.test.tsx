import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Spinner } from './Spinner';

const renderWithTheme = (ui: React.ReactElement) => render(<FaencyProvider>{ui}</FaencyProvider>);

describe('Spinner', () => {
  it('renders a status announcing "Loading" by default', () => {
    renderWithTheme(<Spinner />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading');
  });

  it('announces a custom label', () => {
    renderWithTheme(<Spinner label="Loading more results" />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading more results');
  });

  it('hides the graphic from assistive tech', () => {
    const { container } = renderWithTheme(<Spinner />);

    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('can be hidden entirely when loading is announced elsewhere', () => {
    renderWithTheme(<Spinner aria-hidden />);

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('renders every size', () => {
    (['small', 'medium', 'large'] as const).forEach((size) => {
      const { unmount } = renderWithTheme(<Spinner size={size} />);
      expect(screen.getByRole('status')).toBeInTheDocument();
      unmount();
    });
  });

  it('applies a color', () => {
    const { unmount } = renderWithTheme(<Spinner color="rgb(0, 128, 0)" />);
    expect(styleOf(screen.getByRole('status')).color).toBe('rgb(0, 128, 0)');
    unmount();

    renderWithTheme(<Spinner color="currentColor" />);
    expect(styleOf(screen.getByRole('status')).color).toBe('currentcolor');
  });

  it('resolves a color token', () => {
    renderWithTheme(<Spinner color="$hiContrast" />);

    expect(styleOf(screen.getByRole('status')).color).not.toBe('');
    expect(styleOf(screen.getByRole('status')).color).not.toBe('$hiContrast');
  });

  it('leaves the default color to the stylesheet and lets css win over color', () => {
    const { unmount } = renderWithTheme(<Spinner />);
    expect(styleOf(screen.getByRole('status')).color).toBe('');
    unmount();

    renderWithTheme(<Spinner color="rgb(0, 128, 0)" css={{ c: 'rgb(255, 0, 0)' }} />);
    expect(styleOf(screen.getByRole('status')).color).toBe('rgb(255, 0, 0)');
  });

  it('forwards the ref', () => {
    const ref = React.createRef<HTMLSpanElement>();
    renderWithTheme(<Spinner ref={ref} />);

    expect(ref.current).toBeInstanceOf(HTMLSpanElement);
  });

  it('merges className, css and style, and passes HTML attributes through', () => {
    renderWithTheme(
      <Spinner
        className="custom"
        css={{ mt: '$2', c: 'rgb(255, 0, 0)' }}
        style={{ marginLeft: '4px' }}
        data-testid="spinner"
      />,
    );
    const spinner = screen.getByTestId('spinner');

    expect(spinner.className).toContain('custom');
    expect(styleOf(spinner).marginTop).toBe('var(--space-2)');
    expect(styleOf(spinner).color).toBe('rgb(255, 0, 0)');
    expect(styleOf(spinner).marginLeft).toBe('4px');
  });

  it('works in light and dark themes', () => {
    (['light', 'dark'] as const).forEach((theme) => {
      const { unmount } = render(
        <FaencyProvider defaultTheme={theme}>
          <Spinner />
        </FaencyProvider>,
      );
      expect(screen.getByRole('status')).toBeInTheDocument();
      unmount();
    });
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithTheme(
      <>
        <Spinner />
        <Spinner size="large" label="Loading more results" />
      </>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
