import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Paragraph } from './Paragraph';

describe('Paragraph', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render as p element by default', () => {
    const { container } = renderWithTheme(<Paragraph>Paragraph text</Paragraph>);
    const paragraph = container.querySelector('p');

    expect(paragraph).toBeInTheDocument();
    expect(paragraph).toHaveTextContent('Paragraph text');
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(
      <Paragraph className="custom-paragraph">Paragraph</Paragraph>,
    );
    const paragraph = container.querySelector('p');

    expect(paragraph?.className).toContain('custom-paragraph');
  });

  it('should apply size prop', () => {
    const sizes = ['1', '2'] as const;

    sizes.forEach((size) => {
      const { container, unmount } = renderWithTheme(<Paragraph size={size}>Paragraph</Paragraph>);
      expect(container.querySelector('p')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(
      <Paragraph style={{ color: 'red', padding: '10px' }}>Paragraph</Paragraph>,
    );
    const paragraph = container.querySelector('p') as HTMLElement;

    expect(styleOf(paragraph).color).toBe('red');
    expect(styleOf(paragraph).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(
      <Paragraph css={{ padding: '$4', margin: '$2' }}>Paragraph</Paragraph>,
    );
    const paragraph = container.querySelector('p') as HTMLElement;

    expect(styleOf(paragraph).padding).toBe('var(--space-4)');
    expect(styleOf(paragraph).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Paragraph css={{ padding: '$4', margin: '$2' }} style={{ color: 'blue', padding: '30px' }}>
        Paragraph
      </Paragraph>,
    );
    const paragraph = container.querySelector('p') as HTMLElement;

    expect(styleOf(paragraph).color).toBe('blue');
    expect(styleOf(paragraph).padding).toBe('30px');
    expect(styleOf(paragraph).margin).toBe('var(--space-2)');
  });

  it('should render polymorphically as different element', () => {
    const { container } = renderWithTheme(<Paragraph as="div">Paragraph</Paragraph>);
    const div = container.querySelector('div');

    expect(div).toBeInTheDocument();
    expect(div).toHaveTextContent('Paragraph');
  });

  it('should forward ref correctly', () => {
    const ref = React.createRef<HTMLParagraphElement>();
    renderWithTheme(<Paragraph ref={ref}>Paragraph</Paragraph>);

    expect(ref.current).not.toBeNull();
    expect(ref.current?.nodeName).toBe('P');
  });

  it('should pass through HTML attributes', () => {
    const { container } = renderWithTheme(
      <Paragraph data-testid="test-paragraph" aria-label="Test Paragraph">
        Paragraph
      </Paragraph>,
    );
    const paragraph = container.querySelector('p') as HTMLElement;

    expect(paragraph.getAttribute('data-testid')).toBe('test-paragraph');
    expect(paragraph.getAttribute('aria-label')).toBe('Test Paragraph');
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<Paragraph>Accessible Paragraph</Paragraph>);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="light">
        <Paragraph>Light Paragraph</Paragraph>
      </FaencyProvider>,
    );

    expect(container.querySelector('p')).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="dark">
        <Paragraph>Dark Paragraph</Paragraph>
      </FaencyProvider>,
    );

    expect(container.querySelector('p')).toBeInTheDocument();
  });

  it('should work with different primary colors', () => {
    const colors = ['neon', 'blue', 'orange', 'red', 'green'] as const;

    colors.forEach((color) => {
      const { container, unmount } = render(
        <FaencyProvider primaryColor={color}>
          <Paragraph>Paragraph</Paragraph>
        </FaencyProvider>,
      );

      expect(container.querySelector('p')).toBeInTheDocument();
      unmount();
    });
  });

  it('should treat a numeric size like its string key', () => {
    const { container: numeric } = renderWithTheme(<Paragraph size={2}>Text</Paragraph>);
    const { container: string } = renderWithTheme(<Paragraph size="2">Text</Paragraph>);

    expect(numeric.innerHTML).toContain('size-string-2');
    expect(numeric.innerHTML).toBe(string.innerHTML);
  });
});
