import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Elevation } from './Elevation';

describe('Elevation', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render as div by default', () => {
    const { container } = renderWithTheme(<Elevation>Elevation</Elevation>);
    const elevation = container.firstChild;

    expect(elevation?.nodeName).toBe('DIV');
    expect(elevation).toHaveTextContent('Elevation');
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(
      <Elevation className="custom-elevation">Elevation</Elevation>,
    );
    const elevation = container.firstChild as HTMLElement;

    expect(elevation.className).toContain('custom-elevation');
  });

  it('should apply variant prop', () => {
    const variants = [0, 1, 2, 3, 4, 5] as const;

    variants.forEach((variant) => {
      const { container } = renderWithTheme(<Elevation variant={variant}>Elevation</Elevation>);
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(
      <Elevation style={{ backgroundColor: 'red', padding: '10px' }}>Elevation</Elevation>,
    );
    const elevation = container.firstChild as HTMLElement;

    expect(styleOf(elevation).backgroundColor).toBe('red');
    expect(styleOf(elevation).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(
      <Elevation css={{ padding: '$4', margin: '$2' }}>Elevation</Elevation>,
    );
    const elevation = container.firstChild as HTMLElement;

    expect(styleOf(elevation).padding).toBe('var(--space-4)');
    expect(styleOf(elevation).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Elevation
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      >
        Elevation
      </Elevation>,
    );
    const elevation = container.firstChild as HTMLElement;

    expect(styleOf(elevation).backgroundColor).toBe('blue');
    expect(styleOf(elevation).padding).toBe('30px');
    expect(styleOf(elevation).margin).toBe('var(--space-2)');
  });

  it('should forward ref correctly', () => {
    const ref = { current: null };
    renderWithTheme(<Elevation ref={ref}>Elevation</Elevation>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('should pass through HTML attributes', () => {
    const { container } = renderWithTheme(
      <Elevation data-testid="test-elevation" aria-label="Test Elevation">
        Elevation
      </Elevation>,
    );
    const elevation = container.firstChild as HTMLElement;

    expect(elevation.getAttribute('data-testid')).toBe('test-elevation');
    expect(elevation.getAttribute('aria-label')).toBe('Test Elevation');
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<Elevation>Elevation</Elevation>);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="light">
        <Elevation>Light Elevation</Elevation>
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="dark">
        <Elevation>Dark Elevation</Elevation>
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should render as custom element when as prop is provided', () => {
    const { container } = renderWithTheme(<Elevation as="section">Elevation</Elevation>);
    const elevation = container.firstChild;

    expect(elevation?.nodeName).toBe('SECTION');
    expect(elevation).toHaveTextContent('Elevation');
  });

  it('should render as article element with as prop', () => {
    const { container } = renderWithTheme(<Elevation as="article">Elevation</Elevation>);
    const elevation = container.firstChild;

    expect(elevation?.nodeName).toBe('ARTICLE');
  });

  it('should render as span element with as prop', () => {
    const { container } = renderWithTheme(<Elevation as="span">Elevation</Elevation>);
    const elevation = container.firstChild;

    expect(elevation?.nodeName).toBe('SPAN');
  });

  it('should apply className and styles when using as prop', () => {
    const { container } = renderWithTheme(
      <Elevation as="section" className="custom" style={{ color: 'red' }}>
        Elevation
      </Elevation>,
    );
    const elevation = container.firstChild as HTMLElement;

    expect(elevation.nodeName).toBe('SECTION');
    expect(elevation.className).toContain('custom');
    expect(styleOf(elevation).color).toBe('red');
  });

  it('should forward ref correctly when using as prop', () => {
    const ref = React.createRef<HTMLElement>();
    renderWithTheme(
      <Elevation as="section" ref={ref}>
        Elevation
      </Elevation>,
    );

    expect(ref.current).toBeInstanceOf(HTMLElement);
    expect(ref.current?.nodeName).toBe('SECTION');
  });

  it('should pass a numeric variant to the recipe as its string key', () => {
    const { container } = renderWithTheme(<Elevation variant={2}>Content</Elevation>);

    expect(container.innerHTML).toContain('variant-string-2');
  });
});
