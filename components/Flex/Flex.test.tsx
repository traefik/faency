import { render } from '@testing-library/react';
import { axe } from 'jest-axe';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Flex } from './Flex';

describe('Flex', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render as a div by default', () => {
    const { container } = renderWithTheme(<Flex>Content</Flex>);
    const flex = container.firstChild;

    expect(flex?.nodeName).toBe('DIV');
    expect(flex).toHaveTextContent('Content');
  });

  it('should render with custom element via as prop', () => {
    const { container } = renderWithTheme(<Flex as="section">Content</Flex>);
    const flex = container.firstChild;

    expect(flex?.nodeName).toBe('SECTION');
    expect(flex).toHaveTextContent('Content');
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(<Flex className="custom-class">Content</Flex>);
    const flex = container.firstChild as HTMLElement;

    expect(flex.className).toContain('custom-class');
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(
      <Flex style={{ backgroundColor: 'red', padding: '10px' }}>Content</Flex>,
    );
    const flex = container.firstChild as HTMLElement;

    expect(styleOf(flex).backgroundColor).toBe('red');
    expect(styleOf(flex).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(
      <Flex css={{ padding: '$4', margin: '$2' }}>Content</Flex>,
    );
    const flex = container.firstChild as HTMLElement;

    expect(styleOf(flex).padding).toBe('var(--space-4)');
    expect(styleOf(flex).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Flex
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      >
        Content
      </Flex>,
    );
    const flex = container.firstChild as HTMLElement;

    expect(styleOf(flex).backgroundColor).toBe('blue');
    expect(styleOf(flex).padding).toBe('30px');
    expect(styleOf(flex).margin).toBe('var(--space-2)');
  });

  it('should forward ref correctly', () => {
    const ref = { current: null };
    renderWithTheme(<Flex ref={ref}>Content</Flex>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('should pass through HTML attributes', () => {
    const { container } = renderWithTheme(
      <Flex data-testid="test-flex" aria-label="Test Flex">
        Content
      </Flex>,
    );
    const flex = container.firstChild as HTMLElement;

    expect(flex.getAttribute('data-testid')).toBe('test-flex');
    expect(flex.getAttribute('aria-label')).toBe('Test Flex');
  });

  it('should render multiple children', () => {
    const { container } = renderWithTheme(
      <Flex>
        <span>Child 1</span>
        <span>Child 2</span>
      </Flex>,
    );

    expect(container.textContent).toContain('Child 1');
    expect(container.textContent).toContain('Child 2');
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<Flex>Content</Flex>);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  describe('Flex props', () => {
    it('should render with all direction variants', () => {
      const directions = ['row', 'column', 'rowReverse', 'columnReverse'] as const;
      directions.forEach((dir) => {
        const { container } = renderWithTheme(<Flex direction={dir}>Content</Flex>);
        expect(container.firstChild).toBeInTheDocument();
      });
    });

    it('should render with all align variants', () => {
      const aligns = ['start', 'center', 'end', 'stretch', 'baseline'] as const;
      aligns.forEach((align) => {
        const { container } = renderWithTheme(<Flex align={align}>Content</Flex>);
        expect(container.firstChild).toBeInTheDocument();
      });
    });

    it('should render with all justify variants', () => {
      const justifies = [
        'start',
        'center',
        'end',
        'between',
        'space-evenly',
        'space-between',
        'space-around',
      ] as const;
      justifies.forEach((justify) => {
        const { container } = renderWithTheme(<Flex justify={justify}>Content</Flex>);
        expect(container.firstChild).toBeInTheDocument();
      });
    });

    it('should render with all wrap variants', () => {
      const wraps = ['wrap', 'noWrap', 'wrapReverse'] as const;
      wraps.forEach((wrap) => {
        const { container } = renderWithTheme(<Flex wrap={wrap}>Content</Flex>);
        expect(container.firstChild).toBeInTheDocument();
      });
    });

    it('should render with all gap variants', () => {
      const gaps = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
      gaps.forEach((gap) => {
        const { container } = renderWithTheme(<Flex gap={gap}>Content</Flex>);
        expect(container.firstChild).toBeInTheDocument();
      });
    });
  });

  it('should pass a numeric gap to the recipe as its string key', () => {
    const { container } = renderWithTheme(<Flex gap={2}>Content</Flex>);

    expect(container.innerHTML).toContain('gap-string-2');
  });
});
