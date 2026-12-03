import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import React, { createRef } from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Link } from './Link';

const renderWithTheme = (
  ui: React.ReactElement,
  themeProps: Partial<React.ComponentProps<typeof FaencyProvider>> = {},
) => render(<FaencyProvider {...themeProps}>{ui}</FaencyProvider>);

const RouterLink = React.forwardRef<
  HTMLAnchorElement,
  { to: string } & Omit<React.ComponentPropsWithoutRef<'a'>, 'href'>
>(({ to, ...props }, ref) => <a ref={ref} href={to} data-router-link="" {...props} />);
RouterLink.displayName = 'RouterLink';

describe('Link', () => {
  it('should render an anchor by default', () => {
    renderWithTheme(<Link href="https://traefik.io">Traefik</Link>);
    const link = screen.getByRole('link', { name: 'Traefik' });

    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', 'https://traefik.io');
  });

  it('should apply every variant', () => {
    (['blue', 'primary', 'subtle', 'contrast'] as const).forEach((variant) => {
      const { unmount } = renderWithTheme(
        <Link href="#" variant={variant}>
          {variant}
        </Link>,
      );
      expect(screen.getByRole('link', { name: variant })).toBeInTheDocument();
      unmount();
    });
  });

  it('should render a router link with the as prop', () => {
    const ref = createRef<HTMLAnchorElement>();
    renderWithTheme(
      <Link as={RouterLink} to="/docs" ref={ref} variant="primary">
        Docs
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Docs' });

    expect(link).toHaveAttribute('href', '/docs');
    expect(link).toHaveAttribute('data-router-link');
    expect(ref.current).toBe(link);
  });

  it('should render as another element with the as prop', () => {
    renderWithTheme(
      <Link as="button" type="button">
        Action
      </Link>,
    );

    expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument();
  });

  it('should render with custom className', () => {
    renderWithTheme(
      <Link href="#" className="custom">
        Link
      </Link>,
    );

    expect(screen.getByRole('link').className).toContain('custom');
  });

  it('should apply custom styles via style prop', () => {
    renderWithTheme(
      <Link href="#" style={{ color: 'red', padding: '10px' }}>
        Link
      </Link>,
    );
    const link = screen.getByRole('link');

    expect(styleOf(link).color).toBe('red');
    expect(styleOf(link).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    renderWithTheme(
      <Link href="#" css={{ padding: '$4', margin: '$2' }}>
        Link
      </Link>,
    );
    const link = screen.getByRole('link');

    expect(styleOf(link).padding).toBe('var(--space-4)');
    expect(styleOf(link).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    renderWithTheme(
      <Link
        href="#"
        css={{ padding: '$4', margin: '$2' }}
        style={{ color: 'blue', padding: '30px' }}
      >
        Link
      </Link>,
    );
    const link = screen.getByRole('link');

    expect(styleOf(link).padding).toBe('30px');
    expect(styleOf(link).margin).toBe('var(--space-2)');
    expect(styleOf(link).color).toBe('blue');
  });

  it('should forward refs', () => {
    const ref = createRef<HTMLAnchorElement>();
    renderWithTheme(
      <Link href="#" ref={ref}>
        Link
      </Link>,
    );

    expect(ref.current).toBe(screen.getByRole('link'));
  });

  it('should pass through HTML attributes', () => {
    renderWithTheme(
      <Link href="#" target="_blank" rel="noreferrer" data-testid="link">
        Link
      </Link>,
    );
    const link = screen.getByTestId('link');

    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer');
  });

  it('should render in light and dark themes with primary colors', () => {
    (['light', 'dark'] as const).forEach((theme) => {
      (['blue', 'neon', 'orange'] as const).forEach((primaryColor) => {
        const { unmount } = renderWithTheme(
          <Link href="#" variant="primary">
            Link
          </Link>,
          { forcedTheme: theme, primaryColor },
        );
        expect(screen.getByRole('link')).toBeInTheDocument();
        unmount();
      });
    });
  });

  it('should not have accessibility violations', async () => {
    const { container } = renderWithTheme(<Link href="https://traefik.io">Traefik</Link>);

    expect(await axe(container)).toHaveNoViolations();
  });
});
