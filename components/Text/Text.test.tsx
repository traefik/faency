import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Text } from './Text';

describe('Text', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render as span element by default', () => {
    const { container } = renderWithTheme(<Text>Text content</Text>);
    const span = container.querySelector('span');

    expect(span).toBeInTheDocument();
    expect(span).toHaveTextContent('Text content');
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(<Text className="custom-text">Text</Text>);
    const span = container.querySelector('span');

    expect(span?.className).toContain('custom-text');
  });

  it('should apply size prop', () => {
    const sizes = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

    sizes.forEach((size) => {
      const { container, unmount } = renderWithTheme(<Text size={size}>Text</Text>);
      expect(container.querySelector('span')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply weight prop', () => {
    const weights = ['light', 'regular', 'medium', 'bold'] as const;

    weights.forEach((weight) => {
      const { container, unmount } = renderWithTheme(<Text weight={weight}>Text</Text>);
      expect(container.querySelector('span')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply variant prop', () => {
    const variants = ['subtle', 'contrast'] as const;

    variants.forEach((variant) => {
      const { container, unmount } = renderWithTheme(<Text variant={variant}>Text</Text>);
      expect(container.querySelector('span')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply gradient prop', () => {
    const { container } = renderWithTheme(<Text gradient>Text</Text>);
    expect(container.querySelector('span')).toBeInTheDocument();
  });

  it('should apply transform prop', () => {
    const transforms = ['uppercase', 'capitalize', 'capitalizeWords'] as const;

    transforms.forEach((transform) => {
      const { container, unmount } = renderWithTheme(<Text transform={transform}>Text</Text>);
      expect(container.querySelector('span')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply noWrap prop', () => {
    const { container } = renderWithTheme(<Text noWrap>Text</Text>);
    expect(container.querySelector('span')).toBeInTheDocument();
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(
      <Text style={{ color: 'red', fontSize: '16px' }}>Text</Text>,
    );
    const span = container.querySelector('span') as HTMLElement;

    expect(styleOf(span).color).toBe('red');
    expect(styleOf(span).fontSize).toBe('16px');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(<Text css={{ padding: '$4', margin: '$2' }}>Text</Text>);
    const span = container.querySelector('span') as HTMLElement;

    expect(styleOf(span).padding).toBe('var(--space-4)');
    expect(styleOf(span).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Text css={{ padding: '$4', margin: '$2' }} style={{ color: 'blue', padding: '30px' }}>
        Text
      </Text>,
    );
    const span = container.querySelector('span') as HTMLElement;

    expect(styleOf(span).color).toBe('blue');
    expect(styleOf(span).padding).toBe('30px');
    expect(styleOf(span).margin).toBe('var(--space-2)');
  });

  it('should render polymorphically as different element', () => {
    const { container } = renderWithTheme(<Text as="div">Text</Text>);
    const div = container.querySelector('div');

    expect(div).toBeInTheDocument();
    expect(div).toHaveTextContent('Text');
  });

  it('should forward ref correctly', () => {
    const ref = React.createRef<HTMLSpanElement>();
    renderWithTheme(<Text ref={ref}>Text</Text>);

    expect(ref.current).not.toBeNull();
    expect(ref.current?.nodeName).toBe('SPAN');
  });

  it('should pass through HTML attributes', () => {
    const { container } = renderWithTheme(
      <Text data-testid="test-text" aria-label="Test Text">
        Text
      </Text>,
    );
    const span = container.querySelector('span') as HTMLElement;

    expect(span.getAttribute('data-testid')).toBe('test-text');
    expect(span.getAttribute('aria-label')).toBe('Test Text');
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<Text>Accessible Text</Text>);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="light">
        <Text>Light Text</Text>
      </FaencyProvider>,
    );

    expect(container.querySelector('span')).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="dark">
        <Text>Dark Text</Text>
      </FaencyProvider>,
    );

    expect(container.querySelector('span')).toBeInTheDocument();
  });

  it('should work with different primary colors', () => {
    const colors = ['neon', 'blue', 'orange', 'red', 'green'] as const;

    colors.forEach((color) => {
      const { container, unmount } = render(
        <FaencyProvider primaryColor={color}>
          <Text>Text</Text>
        </FaencyProvider>,
      );

      expect(container.querySelector('span')).toBeInTheDocument();
      unmount();
    });
  });

  it('should treat a numeric size like its string key', () => {
    const { container: numeric } = renderWithTheme(<Text size={2}>Text</Text>);
    const { container: string } = renderWithTheme(<Text size="2">Text</Text>);

    expect(numeric.innerHTML).toContain('size-string-2');
    expect(numeric.innerHTML).toBe(string.innerHTML);
  });
});
