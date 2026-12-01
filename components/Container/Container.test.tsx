import { render } from '@testing-library/react';
import { axe } from 'jest-axe';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Container } from './Container';

describe('Container', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render as a div by default', () => {
    const { container } = renderWithTheme(<Container>Content</Container>);
    const element = container.firstChild;

    expect(element?.nodeName).toBe('DIV');
    expect(element).toHaveTextContent('Content');
  });

  it('should render with custom element via as prop', () => {
    const { container } = renderWithTheme(<Container as="section">Content</Container>);
    const element = container.firstChild;

    expect(element?.nodeName).toBe('SECTION');
    expect(element).toHaveTextContent('Content');
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(<Container className="custom-class">Content</Container>);
    const element = container.firstChild as HTMLElement;

    expect(element.className).toContain('custom-class');
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(
      <Container style={{ backgroundColor: 'red', padding: '10px' }}>Content</Container>,
    );
    const element = container.firstChild as HTMLElement;

    expect(styleOf(element).backgroundColor).toBe('red');
    expect(styleOf(element).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(
      <Container css={{ padding: '$4', margin: '$2' }}>Content</Container>,
    );
    const element = container.firstChild as HTMLElement;

    expect(styleOf(element).padding).toBe('var(--space-4)');
    expect(styleOf(element).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Container
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      >
        Content
      </Container>,
    );
    const element = container.firstChild as HTMLElement;

    expect(styleOf(element).backgroundColor).toBe('blue');
    expect(styleOf(element).padding).toBe('30px');
    expect(styleOf(element).margin).toBe('var(--space-2)');
  });

  it('should forward ref correctly', () => {
    const ref = { current: null };
    renderWithTheme(<Container ref={ref}>Content</Container>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('should pass through HTML attributes', () => {
    const { container } = renderWithTheme(
      <Container data-testid="test-container" aria-label="Test Container">
        Content
      </Container>,
    );
    const element = container.firstChild as HTMLElement;

    expect(element.getAttribute('data-testid')).toBe('test-container');
    expect(element.getAttribute('aria-label')).toBe('Test Container');
  });

  it('should render multiple children', () => {
    const { container } = renderWithTheme(
      <Container>
        <span>Child 1</span>
        <span>Child 2</span>
      </Container>,
    );

    expect(container.textContent).toContain('Child 1');
    expect(container.textContent).toContain('Child 2');
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<Container>Content</Container>);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  describe('Container props', () => {
    it('should render with all size variants', () => {
      const sizes = ['1', '2', '3', '4'] as const;
      sizes.forEach((size) => {
        const { container } = renderWithTheme(<Container size={size}>Content</Container>);
        expect(container.firstChild).toBeInTheDocument();
      });
    });

    it('should render with noGutter prop', () => {
      const { container } = renderWithTheme(<Container noGutter>Content</Container>);
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  it('should treat a numeric size like its string key', () => {
    const { container: numeric } = renderWithTheme(<Container size={2}>Content</Container>);
    const { container: string } = renderWithTheme(<Container size="2">Content</Container>);

    expect(numeric.innerHTML).toContain('size-string-2');
    expect(numeric.innerHTML).toBe(string.innerHTML);
  });
});
