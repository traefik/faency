import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Card } from './Card';

describe('Card', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render as div by default', () => {
    const { container } = renderWithTheme(<Card>Card</Card>);
    const card = container.firstChild;

    expect(card?.nodeName).toBe('DIV');
    expect(card).toHaveTextContent('Card');
  });

  it('should render as button when interactive', () => {
    const { container } = renderWithTheme(<Card interactive>Card</Card>);
    const card = container.firstChild;

    expect(card?.nodeName).toBe('BUTTON');
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(<Card className="custom-card">Card</Card>);
    const card = container.firstChild as HTMLElement;

    expect(card.className).toContain('custom-card');
  });

  it('should apply elevation prop', () => {
    const elevations = [0, 1, 2, 3, 4, 5] as const;

    elevations.forEach((elevation) => {
      const { container } = renderWithTheme(<Card elevation={elevation}>Card</Card>);
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  it('should apply variant prop', () => {
    const variants = ['inner', 'ghost'] as const;

    variants.forEach((variant) => {
      const { container } = renderWithTheme(<Card variant={variant}>Card</Card>);
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  it('should apply active prop', () => {
    const { container } = renderWithTheme(<Card active>Card</Card>);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('should combine multiple variant props', () => {
    const { container } = renderWithTheme(
      <Card elevation={2 as const} variant="ghost" active>
        Combined Card
      </Card>,
    );
    expect(container.firstChild).toBeInTheDocument();
    expect(container.firstChild).toHaveTextContent('Combined Card');
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(
      <Card style={{ backgroundColor: 'red', padding: '10px' }}>Card</Card>,
    );
    const card = container.firstChild as HTMLElement;

    expect(styleOf(card).backgroundColor).toBe('red');
    expect(styleOf(card).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(<Card css={{ padding: '$4', margin: '$2' }}>Card</Card>);
    const card = container.firstChild as HTMLElement;

    expect(styleOf(card).padding).toBe('var(--space-4)');
    expect(styleOf(card).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Card
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      >
        Card
      </Card>,
    );
    const card = container.firstChild as HTMLElement;

    expect(styleOf(card).backgroundColor).toBe('blue');
    expect(styleOf(card).padding).toBe('30px');
    expect(styleOf(card).margin).toBe('var(--space-2)');
  });

  it('should forward ref correctly', () => {
    const ref = { current: null };
    renderWithTheme(<Card ref={ref}>Card</Card>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('should forward ref correctly for interactive card', () => {
    const ref = { current: null };
    renderWithTheme(
      <Card ref={ref} interactive>
        Card
      </Card>,
    );

    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('should pass through HTML attributes', () => {
    const { container } = renderWithTheme(
      <Card data-testid="test-card" aria-label="Test Card">
        Card
      </Card>,
    );
    const card = container.firstChild as HTMLElement;

    expect(card.getAttribute('data-testid')).toBe('test-card');
    expect(card.getAttribute('aria-label')).toBe('Test Card');
  });

  it('should handle onClick for interactive card', () => {
    const handleClick = jest.fn();
    const { container } = renderWithTheme(
      <Card interactive onClick={handleClick}>
        Clickable Card
      </Card>,
    );
    const card = container.firstChild as HTMLButtonElement;

    card.click();
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should have tabIndex 0 for interactive card', () => {
    const { container } = renderWithTheme(<Card interactive>Card</Card>);
    const card = container.firstChild as HTMLElement;

    expect(card.getAttribute('tabindex')).toBe('0');
  });

  it('should have no accessibility violations for static card', async () => {
    const { container } = renderWithTheme(<Card>Card</Card>);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should have no accessibility violations for interactive card', async () => {
    const { container } = renderWithTheme(<Card interactive>Card</Card>);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="light">
        <Card>Light Card</Card>
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="dark">
        <Card>Dark Card</Card>
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should render as custom element when as prop is provided', () => {
    const { container } = renderWithTheme(<Card as="section">Card</Card>);
    const card = container.firstChild;

    expect(card?.nodeName).toBe('SECTION');
    expect(card).toHaveTextContent('Card');
  });

  it('should render as article element with as prop', () => {
    const { container } = renderWithTheme(<Card as="article">Card</Card>);
    const card = container.firstChild;

    expect(card?.nodeName).toBe('ARTICLE');
  });

  it('should render as anchor element with as prop', () => {
    const { container } = renderWithTheme(
      <Card as="a" href="/test">
        Card Link
      </Card>,
    );
    const card = container.firstChild as HTMLAnchorElement;

    expect(card.nodeName).toBe('A');
    expect(card.href).toContain('/test');
  });

  it('should override interactive default when as prop is provided', () => {
    const { container } = renderWithTheme(
      <Card as="section" interactive>
        Card
      </Card>,
    );
    const card = container.firstChild;

    expect(card?.nodeName).toBe('SECTION');
  });

  it('should apply className and styles when using as prop', () => {
    const { container } = renderWithTheme(
      <Card as="section" className="custom" style={{ color: 'red' }}>
        Card
      </Card>,
    );
    const card = container.firstChild as HTMLElement;

    expect(card.nodeName).toBe('SECTION');
    expect(card.className).toContain('custom');
    expect(styleOf(card).color).toBe('red');
  });

  it('should forward ref correctly when using as prop', () => {
    const ref = React.createRef<HTMLElement>();
    renderWithTheme(
      <Card as="section" ref={ref}>
        Card
      </Card>,
    );

    expect(ref.current).toBeInstanceOf(HTMLElement);
    expect(ref.current?.nodeName).toBe('SECTION');
  });

  it('should pass a numeric elevation to the recipe as its string key', () => {
    const { container } = renderWithTheme(<Card elevation={2}>Content</Card>);

    expect(container.innerHTML).toContain('elevation-string-2');
  });

  it('should pass a numeric elevation to the interactive recipe as its string key', () => {
    const { container } = renderWithTheme(
      <Card interactive elevation={2}>
        Content
      </Card>,
    );

    expect(container.innerHTML).toContain('elevation-string-2');
  });
});
