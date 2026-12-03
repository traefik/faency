import { render } from '@testing-library/react';
import { axe } from 'jest-axe';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Badge, COLORS } from './Badge';

describe('Badge', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render as span by default', () => {
    const { container } = renderWithTheme(<Badge>Badge</Badge>);
    const badge = container.firstChild;

    expect(badge?.nodeName).toBe('SPAN');
    expect(badge).toHaveTextContent('Badge');
  });

  it('should render as button when interactive', () => {
    const { container } = renderWithTheme(<Badge interactive>Badge</Badge>);
    const badge = container.firstChild;

    expect(badge?.nodeName).toBe('BUTTON');
  });

  it('should render with custom element via as prop', () => {
    const { container } = renderWithTheme(<Badge as="section">Badge</Badge>);
    const badge = container.firstChild;

    expect(badge?.nodeName).toBe('SECTION');
    expect(badge).toHaveTextContent('Badge');
  });

  it('should render as link with as prop and interactive', () => {
    const { getByRole } = renderWithTheme(
      <Badge as="a" href="https://traefik.io" interactive>
        Link Badge
      </Badge>,
    );

    expect(getByRole('link')).toBeInTheDocument();
    expect(getByRole('link')).toHaveTextContent('Link Badge');
    expect(getByRole('link')).toHaveAttribute('href', 'https://traefik.io');
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(<Badge className="custom-badge">Badge</Badge>);
    const badge = container.firstChild as HTMLElement;

    expect(badge.className).toContain('custom-badge');
  });

  it('should apply variant prop', () => {
    const variants = ['neon', 'green', 'blue'] as const;

    variants.forEach((variant) => {
      const { container } = renderWithTheme(<Badge variant={variant}>Badge</Badge>);
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  it('should apply size prop', () => {
    const sizes = ['small', 'large'] as const;

    sizes.forEach((size) => {
      const { container } = renderWithTheme(<Badge size={size}>Badge</Badge>);
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  it('should render with all available colors', () => {
    COLORS.forEach((color) => {
      const { container } = renderWithTheme(<Badge css={{ color: color }}>{color} Badge</Badge>);
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  it('should apply alphaBg prop', () => {
    const { container } = renderWithTheme(<Badge alphaBg>Badge</Badge>);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('should apply borderless prop', () => {
    const { container } = renderWithTheme(<Badge borderless>Badge</Badge>);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('should combine multiple variant props', () => {
    const { container } = renderWithTheme(
      <Badge variant="neon" size="small" alphaBg borderless>
        Combined Badge
      </Badge>,
    );
    expect(container.firstChild).toBeInTheDocument();
    expect(container.firstChild).toHaveTextContent('Combined Badge');
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(
      <Badge style={{ backgroundColor: 'red', padding: '10px' }}>Badge</Badge>,
    );
    const badge = container.firstChild as HTMLElement;

    expect(styleOf(badge).backgroundColor).toBe('red');
    expect(styleOf(badge).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(
      <Badge css={{ padding: '$4', margin: '$2' }}>Badge</Badge>,
    );
    const badge = container.firstChild as HTMLElement;

    expect(styleOf(badge).padding).toBe('var(--space-4)');
    expect(styleOf(badge).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Badge
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      >
        Badge
      </Badge>,
    );
    const badge = container.firstChild as HTMLElement;

    expect(styleOf(badge).backgroundColor).toBe('blue');
    expect(styleOf(badge).padding).toBe('30px');
    expect(styleOf(badge).margin).toBe('var(--space-2)');
  });

  it('should forward ref correctly', () => {
    const ref = { current: null };
    renderWithTheme(<Badge ref={ref}>Badge</Badge>);

    expect(ref.current).toBeInstanceOf(HTMLSpanElement);
  });

  it('should forward ref correctly for interactive badge', () => {
    const ref = { current: null };
    renderWithTheme(
      <Badge ref={ref} interactive>
        Badge
      </Badge>,
    );

    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('should pass through HTML attributes', () => {
    const { container } = renderWithTheme(
      <Badge data-testid="test-badge" aria-label="Test Badge">
        Badge
      </Badge>,
    );
    const badge = container.firstChild as HTMLElement;

    expect(badge.getAttribute('data-testid')).toBe('test-badge');
    expect(badge.getAttribute('aria-label')).toBe('Test Badge');
  });

  it('should handle onClick for interactive badge', () => {
    const handleClick = jest.fn();
    const { container } = renderWithTheme(
      <Badge interactive onClick={handleClick}>
        Clickable Badge
      </Badge>,
    );
    const badge = container.firstChild as HTMLButtonElement;

    badge.click();
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should have no accessibility violations for static badge', async () => {
    const { container } = renderWithTheme(<Badge>Badge</Badge>);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should have no accessibility violations for interactive badge', async () => {
    const { container } = renderWithTheme(<Badge interactive>Badge</Badge>);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="light">
        <Badge>Light Badge</Badge>
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="dark">
        <Badge>Dark Badge</Badge>
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });
});
