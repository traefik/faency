import { render } from '@testing-library/react';
import { axe } from 'jest-axe';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Grid } from './Grid';

describe('Grid', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render as a div by default', () => {
    const { container } = renderWithTheme(<Grid>Content</Grid>);
    const grid = container.firstChild;

    expect(grid?.nodeName).toBe('DIV');
    expect(grid).toHaveTextContent('Content');
  });

  it('should render with custom element via as prop', () => {
    const { container } = renderWithTheme(<Grid as="section">Content</Grid>);
    const grid = container.firstChild;

    expect(grid?.nodeName).toBe('SECTION');
    expect(grid).toHaveTextContent('Content');
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(<Grid className="custom-class">Content</Grid>);
    const grid = container.firstChild as HTMLElement;

    expect(grid.className).toContain('custom-class');
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(
      <Grid style={{ backgroundColor: 'red', padding: '10px' }}>Content</Grid>,
    );
    const grid = container.firstChild as HTMLElement;

    expect(styleOf(grid).backgroundColor).toBe('red');
    expect(styleOf(grid).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(
      <Grid css={{ padding: '$4', margin: '$2' }}>Content</Grid>,
    );
    const grid = container.firstChild as HTMLElement;

    expect(styleOf(grid).padding).toBe('var(--space-4)');
    expect(styleOf(grid).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Grid
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      >
        Content
      </Grid>,
    );
    const grid = container.firstChild as HTMLElement;

    expect(styleOf(grid).backgroundColor).toBe('blue');
    expect(styleOf(grid).padding).toBe('30px');
    expect(styleOf(grid).margin).toBe('var(--space-2)');
  });

  it('should forward ref correctly', () => {
    const ref = { current: null };
    renderWithTheme(<Grid ref={ref}>Content</Grid>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('should pass through HTML attributes', () => {
    const { container } = renderWithTheme(
      <Grid data-testid="test-grid" aria-label="Test Grid">
        Content
      </Grid>,
    );
    const grid = container.firstChild as HTMLElement;

    expect(grid.getAttribute('data-testid')).toBe('test-grid');
    expect(grid.getAttribute('aria-label')).toBe('Test Grid');
  });

  it('should render multiple children', () => {
    const { container } = renderWithTheme(
      <Grid>
        <span>Child 1</span>
        <span>Child 2</span>
      </Grid>,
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
      const { container } = renderWithTheme(<Grid as={element}>Content</Grid>);
      const grid = container.firstChild;

      expect(grid?.nodeName).toBe(element.toUpperCase());
    });
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<Grid>Content</Grid>);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="light">
        <Grid>Light theme content</Grid>
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="dark">
        <Grid>Dark theme content</Grid>
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should work with different primary colors', () => {
    const colors = ['blue', 'neon', 'orange', 'red', 'green'] as const;

    colors.forEach((color) => {
      const { container } = render(
        <FaencyProvider primaryColor={color}>
          <Grid>Content</Grid>
        </FaencyProvider>,
      );

      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('Grid props', () => {
    it('should render with all align variants', () => {
      const aligns = ['start', 'center', 'end', 'stretch', 'baseline'] as const;
      aligns.forEach((align) => {
        const { container } = renderWithTheme(<Grid align={align}>Content</Grid>);
        expect(container.firstChild).toBeInTheDocument();
      });
    });

    it('should render with all justify variants', () => {
      const justifies = ['start', 'center', 'end', 'between'] as const;
      justifies.forEach((justify) => {
        const { container } = renderWithTheme(<Grid justify={justify}>Content</Grid>);
        expect(container.firstChild).toBeInTheDocument();
      });
    });

    it('should render with all flow variants', () => {
      const flows = ['row', 'column', 'dense', 'rowDense', 'columnDense'] as const;
      flows.forEach((flow) => {
        const { container } = renderWithTheme(<Grid flow={flow}>Content</Grid>);
        expect(container.firstChild).toBeInTheDocument();
      });
    });

    it('should render with all column variants', () => {
      const columns = [1, 2, 3, 4] as const;
      columns.forEach((col) => {
        const { container } = renderWithTheme(<Grid columns={col}>Content</Grid>);
        expect(container.firstChild).toBeInTheDocument();
      });
    });

    it('sets the column count through a class, so css can override it', () => {
      const { container } = renderWithTheme(
        <Grid columns="2" css={{ gridTemplateColumns: '20px 1fr 20px' }}>
          Content
        </Grid>,
      );
      const grid = container.firstChild as HTMLElement;

      expect(grid.getAttribute('style')).toMatch(/--gridColumns[\w-]*: 2/);
      expect(grid.style.gridTemplateColumns).toBe('');
    });

    it('should render with all gap variants', () => {
      const gaps = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
      gaps.forEach((gap) => {
        const { container } = renderWithTheme(<Grid gap={gap}>Content</Grid>);
        expect(container.firstChild).toBeInTheDocument();
      });
    });

    it('should render with all gapX variants', () => {
      const gapXs = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
      gapXs.forEach((gapX) => {
        const { container } = renderWithTheme(<Grid gapX={gapX}>Content</Grid>);
        expect(container.firstChild).toBeInTheDocument();
      });
    });

    it('should render with all gapY variants', () => {
      const gapYs = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
      gapYs.forEach((gapY) => {
        const { container } = renderWithTheme(<Grid gapY={gapY}>Content</Grid>);
        expect(container.firstChild).toBeInTheDocument();
      });
    });

    it('should render with combined gap props', () => {
      const { container } = renderWithTheme(
        <Grid gapX={2} gapY={4}>
          Content
        </Grid>,
      );
      expect(container.firstChild).toBeInTheDocument();
    });

    it('should render with multiple grid props combined', () => {
      const { container } = renderWithTheme(
        <Grid columns={3} gap={4} align="center" justify="between" flow="row">
          <div>Item 1</div>
          <div>Item 2</div>
          <div>Item 3</div>
        </Grid>,
      );
      const grid = container.firstChild;

      expect(grid).toBeInTheDocument();
      expect(container.textContent).toContain('Item 1');
      expect(container.textContent).toContain('Item 2');
      expect(container.textContent).toContain('Item 3');
    });
  });

  it('should pass numeric gaps to the recipe as their string keys', () => {
    const { container } = renderWithTheme(
      <Grid gap={2} gapX={2} gapY={2}>
        Content
      </Grid>,
    );

    expect(container.innerHTML).toContain('gap-string-2');
    expect(container.innerHTML).toContain('gapX-string-2');
    expect(container.innerHTML).toContain('gapY-string-2');
  });
});
