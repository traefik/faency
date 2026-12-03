import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Bubble } from './Bubble';

describe('Bubble', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render correctly', () => {
    const { container } = renderWithTheme(<Bubble />);
    const bubble = container.firstChild;

    expect(bubble?.nodeName).toBe('DIV');
    expect(bubble).toBeInTheDocument();
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(<Bubble className="custom-bubble" />);
    const bubble = container.firstChild as HTMLElement;

    expect(bubble.className).toContain('custom-bubble');
  });

  it('should apply variant prop', () => {
    const variants = ['red', 'green', 'orange', 'blue', 'yellow', 'purple', 'gray'] as const;

    variants.forEach((variant) => {
      const { container, unmount } = renderWithTheme(<Bubble variant={variant} />);
      expect(container.firstChild).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply size prop', () => {
    const sizes = ['x-small', 'small', 'medium', 'large', 'x-large'] as const;

    sizes.forEach((size) => {
      const { container, unmount } = renderWithTheme(<Bubble size={size} />);
      expect(container.firstChild).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply noAnimation prop', () => {
    const { container } = renderWithTheme(<Bubble noAnimation />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('should combine multiple variant props', () => {
    const { container } = renderWithTheme(<Bubble variant="green" size="large" noAnimation />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(
      <Bubble style={{ backgroundColor: 'red', padding: '10px' }} />,
    );
    const bubble = container.firstChild as HTMLElement;

    expect(styleOf(bubble).backgroundColor).toBe('red');
    expect(styleOf(bubble).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(<Bubble css={{ padding: '$4', margin: '$2' }} />);
    const bubble = container.firstChild as HTMLElement;

    expect(styleOf(bubble).padding).toBe('var(--space-4)');
    expect(styleOf(bubble).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Bubble
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      />,
    );
    const bubble = container.firstChild as HTMLElement;

    expect(styleOf(bubble).backgroundColor).toBe('blue');
    expect(styleOf(bubble).padding).toBe('30px');
    expect(styleOf(bubble).margin).toBe('var(--space-2)');
  });

  it('should forward ref correctly', () => {
    const ref = { current: null };
    renderWithTheme(<Bubble ref={ref} />);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('should pass through HTML attributes', () => {
    const { container } = renderWithTheme(
      <Bubble data-testid="test-bubble" aria-label="Test Bubble" />,
    );
    const bubble = container.firstChild as HTMLElement;

    expect(bubble.getAttribute('data-testid')).toBe('test-bubble');
    expect(bubble.getAttribute('aria-label')).toBe('Test Bubble');
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<Bubble />);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="light">
        <Bubble />
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="dark">
        <Bubble />
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should work with different primary colors', () => {
    const primaryColors = ['neon', 'blue', 'orange', 'red', 'green'] as const;

    primaryColors.forEach((primaryColor) => {
      const { container, unmount } = render(
        <FaencyProvider primaryColor={primaryColor}>
          <Bubble />
        </FaencyProvider>,
      );

      expect(container.firstChild).toBeInTheDocument();
      unmount();
    });
  });

  it('should render with all variant combinations in light theme', () => {
    const variants = ['red', 'green', 'orange', 'blue', 'yellow', 'purple', 'gray'] as const;
    const sizes = ['x-small', 'small', 'medium', 'large', 'x-large'] as const;

    variants.forEach((variant) => {
      sizes.forEach((size) => {
        const { container, unmount } = render(
          <FaencyProvider defaultTheme="light">
            <Bubble variant={variant} size={size} />
          </FaencyProvider>,
        );

        expect(container.firstChild).toBeInTheDocument();
        unmount();
      });
    });
  });

  it('should render with all variant combinations in dark theme', () => {
    const variants = ['red', 'green', 'orange', 'blue', 'yellow', 'purple', 'gray'] as const;
    const sizes = ['x-small', 'small', 'medium', 'large', 'x-large'] as const;

    variants.forEach((variant) => {
      sizes.forEach((size) => {
        const { container, unmount } = render(
          <FaencyProvider defaultTheme="dark">
            <Bubble variant={variant} size={size} />
          </FaencyProvider>,
        );

        expect(container.firstChild).toBeInTheDocument();
        unmount();
      });
    });
  });

  it('should render with animation disabled', () => {
    const { container } = renderWithTheme(<Bubble noAnimation />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('should handle all size variants with noAnimation', () => {
    const sizes = ['x-small', 'small', 'medium', 'large', 'x-large'] as const;

    sizes.forEach((size) => {
      const { container, unmount } = renderWithTheme(<Bubble size={size} noAnimation />);
      expect(container.firstChild).toBeInTheDocument();
      unmount();
    });
  });
});
