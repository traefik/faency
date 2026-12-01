import { render } from '@testing-library/react';
import { axe } from 'jest-axe';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Box } from './Box';

describe('Box', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render as a div by default', () => {
    const { container } = renderWithTheme(<Box>Content</Box>);
    const box = container.firstChild;

    expect(box?.nodeName).toBe('DIV');
    expect(box).toHaveTextContent('Content');
  });

  it('should render with custom element via as prop', () => {
    const { container } = renderWithTheme(<Box as="section">Content</Box>);
    const box = container.firstChild;

    expect(box?.nodeName).toBe('SECTION');
    expect(box).toHaveTextContent('Content');
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(<Box className="custom-class">Content</Box>);
    const box = container.firstChild as HTMLElement;

    expect(box.className).toContain('custom-class');
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(
      <Box style={{ backgroundColor: 'red', padding: '10px' }}>Content</Box>,
    );
    const box = container.firstChild as HTMLElement;

    expect(styleOf(box).backgroundColor).toBe('red');
    expect(styleOf(box).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(<Box css={{ padding: '$4', margin: '$2' }}>Content</Box>);
    const box = container.firstChild as HTMLElement;

    expect(styleOf(box).padding).toBe('var(--space-4)');
    expect(styleOf(box).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Box
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      >
        Content
      </Box>,
    );
    const box = container.firstChild as HTMLElement;

    expect(styleOf(box).backgroundColor).toBe('blue');
    // style prop should override css prop
    expect(styleOf(box).padding).toBe('30px');
    expect(styleOf(box).margin).toBe('var(--space-2)');
  });

  it('should forward ref correctly', () => {
    const ref = { current: null };
    renderWithTheme(<Box ref={ref}>Content</Box>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('should pass through HTML attributes', () => {
    const { container } = renderWithTheme(
      <Box data-testid="test-box" aria-label="Test Box">
        Content
      </Box>,
    );
    const box = container.firstChild as HTMLElement;

    expect(box.getAttribute('data-testid')).toBe('test-box');
    expect(box.getAttribute('aria-label')).toBe('Test Box');
  });

  it('should render multiple children', () => {
    const { container } = renderWithTheme(
      <Box>
        <span>Child 1</span>
        <span>Child 2</span>
      </Box>,
    );

    expect(container.textContent).toContain('Child 1');
    expect(container.textContent).toContain('Child 2');
  });

  it('should render with different semantic elements', () => {
    const elements: Array<keyof JSX.IntrinsicElements> = [
      'article',
      'aside',
      'footer',
      'header',
      'main',
      'nav',
      'section',
    ];

    elements.forEach((element) => {
      const { container } = renderWithTheme(<Box as={element}>Content</Box>);
      const box = container.firstChild;

      expect(box?.nodeName).toBe(element.toUpperCase());
    });
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<Box>Content</Box>);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="light">
        <Box>Light theme content</Box>
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="dark">
        <Box>Dark theme content</Box>
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should work with different primary colors', () => {
    const colors = ['blue', 'neon', 'orange', 'red', 'green'] as const;

    colors.forEach((color) => {
      const { container } = render(
        <FaencyProvider primaryColor={color}>
          <Box>Content</Box>
        </FaencyProvider>,
      );

      expect(container.firstChild).toBeInTheDocument();
    });
  });
});
