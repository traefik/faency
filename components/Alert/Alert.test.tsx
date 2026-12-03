import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Card } from '@/components/Card/Card';

import { Alert } from './Alert';

describe('Alert', () => {
  const renderWithTheme = (ui: React.ReactElement) => render(<FaencyProvider>{ui}</FaencyProvider>);

  const classOf = (ui: React.ReactElement) => {
    const { container, unmount } = renderWithTheme(ui);
    const { className } = container.firstChild as HTMLElement;
    unmount();
    return className;
  };

  it('renders a div by default', () => {
    const { container } = renderWithTheme(<Alert>Alert</Alert>);

    expect(container.firstChild?.nodeName).toBe('DIV');
    expect(container.firstChild).toHaveTextContent('Alert');
  });

  it('keeps the card classes', () => {
    const cardClasses = classOf(<Card>Card</Card>).split(' ');
    const alertClasses = classOf(<Alert>Alert</Alert>).split(' ');

    expect(alertClasses).toEqual(expect.arrayContaining(cardClasses));
  });

  it('applies a distinct class per variant', () => {
    const variants = ['gray', 'info', 'success', 'warning', 'error'] as const;
    const classes = variants.map((variant) => classOf(<Alert variant={variant}>Alert</Alert>));

    expect(new Set(classes).size).toBe(variants.length);
  });

  it('passes card props through', () => {
    const { container } = renderWithTheme(
      <Alert interactive variant="info">
        Alert
      </Alert>,
    );

    expect(container.firstChild?.nodeName).toBe('BUTTON');
    expect(classOf(<Alert elevation={3}>Alert</Alert>)).not.toBe(classOf(<Alert>Alert</Alert>));
  });

  it('renders the `as` element', () => {
    const { container } = renderWithTheme(<Alert as="section">Alert</Alert>);

    expect(container.firstChild?.nodeName).toBe('SECTION');
  });

  it('merges className', () => {
    expect(classOf(<Alert className="custom-alert">Alert</Alert>)).toContain('custom-alert');
  });

  it('applies css and style, with style winning on conflicts', () => {
    const { container } = renderWithTheme(
      <Alert css={{ padding: '$4', margin: '$2' }} style={{ padding: '30px' }}>
        Alert
      </Alert>,
    );
    const alert = container.firstChild as HTMLElement;

    expect(styleOf(alert).padding).toBe('30px');
    expect(styleOf(alert).margin).toBe('var(--space-2)');
  });

  it('forwards the ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = renderWithTheme(<Alert ref={ref}>Alert</Alert>);

    expect(ref.current).toBe(container.firstChild);
  });

  it('passes HTML attributes through', () => {
    const { container } = renderWithTheme(
      <Alert role="alert" data-testid="alert">
        Alert
      </Alert>,
    );
    const alert = container.firstChild as HTMLElement;

    expect(alert.getAttribute('role')).toBe('alert');
    expect(alert.getAttribute('data-testid')).toBe('alert');
  });

  it.each(['light', 'dark'] as const)('renders with the %s theme', (theme) => {
    const { container } = render(
      <FaencyProvider defaultTheme={theme}>
        <Alert variant="info">Alert</Alert>
      </FaencyProvider>,
    );

    expect(container.firstChild).toHaveTextContent('Alert');
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithTheme(<Alert variant="error">Alert</Alert>);

    expect(await axe(container)).toHaveNoViolations();
  });
});
