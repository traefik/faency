import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Overlay } from './Overlay';

describe('Overlay', () => {
  const renderWithTheme = (ui: React.ReactElement) => render(<FaencyProvider>{ui}</FaencyProvider>);

  it('should render as a div by default', () => {
    const { container } = renderWithTheme(<Overlay>Content</Overlay>);
    const element = container.firstChild;

    expect(element?.nodeName).toBe('DIV');
    expect(element).toHaveTextContent('Content');
  });

  it('should render with custom element via as prop', () => {
    const { container } = renderWithTheme(<Overlay as="section" />);

    expect(container.firstChild?.nodeName).toBe('SECTION');
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(<Overlay className="custom-class" />);
    const element = container.firstChild as HTMLElement;

    expect(element).toHaveClass('custom-class');
    expect(element.classList.length).toBeGreaterThan(1);
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(<Overlay style={{ position: 'fixed' }} />);

    expect(styleOf(container.firstChild as HTMLElement).position).toBe('fixed');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(<Overlay css={{ p: '$4', m: '$2' }} />);
    const element = container.firstChild as HTMLElement;

    expect(styleOf(element).padding).toBe('var(--space-4)');
    expect(styleOf(element).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Overlay css={{ margin: '$2', padding: '$1' }} style={{ margin: '30px' }} />,
    );
    const element = container.firstChild as HTMLElement;

    expect(styleOf(element).margin).toBe('30px');
    expect(styleOf(element).padding).toBe('var(--space-1)');
  });

  it('should forward ref correctly', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = renderWithTheme(<Overlay ref={ref} />);

    expect(ref.current).toBe(container.firstChild);
  });

  it('should pass through HTML attributes', () => {
    const { getByTestId } = renderWithTheme(
      <Overlay data-testid="overlay" id="overlay" aria-hidden />,
    );
    const element = getByTestId('overlay');

    expect(element).toHaveAttribute('id', 'overlay');
    expect(element).toHaveAttribute('aria-hidden', 'true');
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<Overlay />);

    expect(await axe(container)).toHaveNoViolations();
  });

  it('should work with light and dark themes', () => {
    (['light', 'dark'] as const).forEach((theme) => {
      const { container, unmount } = render(
        <FaencyProvider forcedTheme={theme}>
          <Overlay />
        </FaencyProvider>,
      );

      expect(container.firstChild).toBeInTheDocument();
      unmount();
    });
  });
});
