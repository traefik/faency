import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Panel } from './Panel';

describe('Panel', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render as div by default', () => {
    const { container } = renderWithTheme(<Panel>Panel</Panel>);
    const panel = container.firstChild;

    expect(panel?.nodeName).toBe('DIV');
    expect(panel).toHaveTextContent('Panel');
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(<Panel className="custom-panel">Panel</Panel>);
    const panel = container.firstChild as HTMLElement;

    expect(panel.className).toContain('custom-panel');
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(
      <Panel style={{ backgroundColor: 'red', padding: '10px' }}>Panel</Panel>,
    );
    const panel = container.firstChild as HTMLElement;

    expect(styleOf(panel).backgroundColor).toBe('red');
    expect(styleOf(panel).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(
      <Panel css={{ padding: '$4', margin: '$2' }}>Panel</Panel>,
    );
    const panel = container.firstChild as HTMLElement;

    expect(styleOf(panel).padding).toBe('var(--space-4)');
    expect(styleOf(panel).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Panel
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      >
        Panel
      </Panel>,
    );
    const panel = container.firstChild as HTMLElement;

    expect(styleOf(panel).backgroundColor).toBe('blue');
    expect(styleOf(panel).padding).toBe('30px');
    expect(styleOf(panel).margin).toBe('var(--space-2)');
  });

  it('should forward ref correctly', () => {
    const ref = { current: null };
    renderWithTheme(<Panel ref={ref}>Panel</Panel>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('should pass through HTML attributes', () => {
    const { container } = renderWithTheme(
      <Panel data-testid="test-panel" aria-label="Test Panel">
        Panel
      </Panel>,
    );
    const panel = container.firstChild as HTMLElement;

    expect(panel.getAttribute('data-testid')).toBe('test-panel');
    expect(panel.getAttribute('aria-label')).toBe('Test Panel');
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<Panel>Panel</Panel>);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="light">
        <Panel>Light Panel</Panel>
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="dark">
        <Panel>Dark Panel</Panel>
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should render as custom element when as prop is provided', () => {
    const { container } = renderWithTheme(<Panel as="section">Panel</Panel>);
    const panel = container.firstChild;

    expect(panel?.nodeName).toBe('SECTION');
    expect(panel).toHaveTextContent('Panel');
  });

  it('should render as article element with as prop', () => {
    const { container } = renderWithTheme(<Panel as="article">Panel</Panel>);
    const panel = container.firstChild;

    expect(panel?.nodeName).toBe('ARTICLE');
  });

  it('should render as aside element with as prop', () => {
    const { container } = renderWithTheme(<Panel as="aside">Panel</Panel>);
    const panel = container.firstChild;

    expect(panel?.nodeName).toBe('ASIDE');
  });

  it('should apply className and styles when using as prop', () => {
    const { container } = renderWithTheme(
      <Panel as="section" className="custom" style={{ color: 'red' }}>
        Panel
      </Panel>,
    );
    const panel = container.firstChild as HTMLElement;

    expect(panel.nodeName).toBe('SECTION');
    expect(panel.className).toContain('custom');
    expect(styleOf(panel).color).toBe('red');
  });

  it('should forward ref correctly when using as prop', () => {
    const ref = React.createRef<HTMLElement>();
    renderWithTheme(
      <Panel as="section" ref={ref}>
        Panel
      </Panel>,
    );

    expect(ref.current).toBeInstanceOf(HTMLElement);
    expect(ref.current?.nodeName).toBe('SECTION');
  });
});
