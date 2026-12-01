import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Blockquote } from './Blockquote';

describe('Blockquote', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render as blockquote element by default', () => {
    const { container } = renderWithTheme(<Blockquote>Quote text</Blockquote>);
    const blockquote = container.querySelector('blockquote');

    expect(blockquote).toBeInTheDocument();
    expect(blockquote).toHaveTextContent('Quote text');
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(
      <Blockquote className="custom-blockquote">Quote</Blockquote>,
    );
    const blockquote = container.querySelector('blockquote');

    expect(blockquote?.className).toContain('custom-blockquote');
  });

  it('should apply size prop', () => {
    const sizes = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

    sizes.forEach((size) => {
      const { container, unmount } = renderWithTheme(<Blockquote size={size}>Quote</Blockquote>);
      expect(container.querySelector('blockquote')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply weight prop', () => {
    const weights = ['light', 'regular', 'medium', 'bold'] as const;

    weights.forEach((weight) => {
      const { container, unmount } = renderWithTheme(
        <Blockquote weight={weight}>Quote</Blockquote>,
      );
      expect(container.querySelector('blockquote')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply variant prop', () => {
    const variants = ['subtle', 'contrast'] as const;

    variants.forEach((variant) => {
      const { container, unmount } = renderWithTheme(
        <Blockquote variant={variant}>Quote</Blockquote>,
      );
      expect(container.querySelector('blockquote')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply gradient prop', () => {
    const { container } = renderWithTheme(<Blockquote gradient>Quote</Blockquote>);
    expect(container.querySelector('blockquote')).toBeInTheDocument();
  });

  it('should apply transform prop', () => {
    const transforms = ['uppercase', 'capitalize', 'capitalizeWords'] as const;

    transforms.forEach((transform) => {
      const { container, unmount } = renderWithTheme(
        <Blockquote transform={transform}>Quote</Blockquote>,
      );
      expect(container.querySelector('blockquote')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply noWrap prop', () => {
    const { container } = renderWithTheme(<Blockquote noWrap>Quote</Blockquote>);
    expect(container.querySelector('blockquote')).toBeInTheDocument();
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(
      <Blockquote style={{ backgroundColor: 'red', padding: '10px' }}>Quote</Blockquote>,
    );
    const blockquote = container.querySelector('blockquote') as HTMLElement;

    expect(styleOf(blockquote).backgroundColor).toBe('red');
    expect(styleOf(blockquote).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(
      <Blockquote css={{ padding: '$4', margin: '$2' }}>Quote</Blockquote>,
    );
    const blockquote = container.querySelector('blockquote') as HTMLElement;

    expect(styleOf(blockquote).padding).toBe('var(--space-4)');
    expect(styleOf(blockquote).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Blockquote
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      >
        Quote
      </Blockquote>,
    );
    const blockquote = container.querySelector('blockquote') as HTMLElement;

    expect(styleOf(blockquote).backgroundColor).toBe('blue');
    expect(styleOf(blockquote).padding).toBe('30px');
    expect(styleOf(blockquote).margin).toBe('var(--space-2)');
  });

  it('should render polymorphically as different element', () => {
    const { container } = renderWithTheme(<Blockquote as="div">Quote</Blockquote>);
    const div = container.querySelector('div');

    expect(div).toBeInTheDocument();
    expect(div).toHaveTextContent('Quote');
  });

  it('should forward ref correctly', () => {
    const ref = React.createRef<HTMLQuoteElement>();
    renderWithTheme(<Blockquote ref={ref}>Quote</Blockquote>);

    expect(ref.current).not.toBeNull();
    expect(ref.current?.nodeName).toBe('BLOCKQUOTE');
  });

  it('should pass through HTML attributes', () => {
    const { container } = renderWithTheme(
      <Blockquote data-testid="test-blockquote" aria-label="Test Quote">
        Quote
      </Blockquote>,
    );
    const blockquote = container.querySelector('blockquote') as HTMLElement;

    expect(blockquote.getAttribute('data-testid')).toBe('test-blockquote');
    expect(blockquote.getAttribute('aria-label')).toBe('Test Quote');
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<Blockquote>Accessible Quote</Blockquote>);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="light">
        <Blockquote>Light Quote</Blockquote>
      </FaencyProvider>,
    );

    expect(container.querySelector('blockquote')).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="dark">
        <Blockquote>Dark Quote</Blockquote>
      </FaencyProvider>,
    );

    expect(container.querySelector('blockquote')).toBeInTheDocument();
  });

  it('should work with different primary colors', () => {
    const colors = ['neon', 'blue', 'orange', 'red', 'green'] as const;

    colors.forEach((color) => {
      const { container, unmount } = render(
        <FaencyProvider primaryColor={color}>
          <Blockquote>Quote</Blockquote>
        </FaencyProvider>,
      );

      expect(container.querySelector('blockquote')).toBeInTheDocument();
      unmount();
    });
  });

  it('should treat a numeric size like its string key', () => {
    const { container: numeric } = renderWithTheme(<Blockquote size={2}>Quote</Blockquote>);
    const { container: string } = renderWithTheme(<Blockquote size="2">Quote</Blockquote>);

    expect(numeric.innerHTML).toContain('size-string-2');
    expect(numeric.innerHTML).toBe(string.innerHTML);
  });
});
