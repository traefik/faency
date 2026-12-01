import { render } from '@testing-library/react';
import { axe } from 'jest-axe';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render as div by default', () => {
    const { container } = renderWithTheme(<Skeleton />);
    const skeleton = container.firstChild;

    expect(skeleton?.nodeName).toBe('DIV');
  });

  it('should render with text variant by default', () => {
    const { container } = renderWithTheme(<Skeleton />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('should apply variant prop - square', () => {
    const { container } = renderWithTheme(<Skeleton variant="square" />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('should apply variant prop - circle', () => {
    const { container } = renderWithTheme(<Skeleton variant="circle" />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('should apply variant prop - badge', () => {
    const { container } = renderWithTheme(<Skeleton variant="badge" />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('should apply variant prop - button', () => {
    const { container } = renderWithTheme(<Skeleton variant="button" />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('should apply variant prop - text', () => {
    const { container } = renderWithTheme(<Skeleton variant="text" />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('should render with children', () => {
    const { container } = renderWithTheme(
      <Skeleton>
        <div>Child content</div>
      </Skeleton>,
    );
    const skeleton = container.firstChild;

    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toContainHTML('<div>Child content</div>');
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(<Skeleton className="custom-skeleton" />);
    const skeleton = container.firstChild as HTMLElement;

    expect(skeleton.className).toContain('custom-skeleton');
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(<Skeleton style={{ width: '100px', height: '50px' }} />);
    const skeleton = container.firstChild as HTMLElement;

    expect(styleOf(skeleton).width).toBe('100px');
    expect(styleOf(skeleton).height).toBe('50px');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(<Skeleton css={{ width: '$6', height: '$5' }} />);
    const skeleton = container.firstChild as HTMLElement;

    expect(styleOf(skeleton).width).toBe('var(--sizes-6)');
    expect(styleOf(skeleton).height).toBe('var(--sizes-5)');
  });

  it('should apply CSS prop with size shorthand', () => {
    const { container } = renderWithTheme(<Skeleton css={{ size: '$6' }} />);
    const skeleton = container.firstChild as HTMLElement;

    expect(styleOf(skeleton).width).toBe('var(--sizes-6)');
    expect(styleOf(skeleton).height).toBe('var(--sizes-6)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Skeleton
        css={{ width: '$6', height: '$5' }}
        style={{ backgroundColor: 'red', width: '100px' }}
      />,
    );
    const skeleton = container.firstChild as HTMLElement;

    expect(styleOf(skeleton).backgroundColor).toBe('red');
    expect(styleOf(skeleton).width).toBe('100px');
    expect(styleOf(skeleton).height).toBe('var(--sizes-5)');
  });

  it('should forward ref correctly', () => {
    const ref = { current: null };
    renderWithTheme(<Skeleton ref={ref} />);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('should pass through HTML attributes', () => {
    const { container } = renderWithTheme(
      <Skeleton data-testid="test-skeleton" aria-label="Loading" />,
    );
    const skeleton = container.firstChild as HTMLElement;

    expect(skeleton.getAttribute('data-testid')).toBe('test-skeleton');
    expect(skeleton.getAttribute('aria-label')).toBe('Loading');
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<Skeleton aria-busy="true" />);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="light">
        <Skeleton />
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="dark">
        <Skeleton />
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should render all variants without errors', () => {
    const variants = ['square', 'circle', 'badge', 'button', 'text'] as const;

    variants.forEach((variant) => {
      const { container } = renderWithTheme(<Skeleton variant={variant} />);
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  it('should render as different element when using as prop', () => {
    const { container } = renderWithTheme(<Skeleton as="span" />);
    const skeleton = container.firstChild;

    expect(skeleton?.nodeName).toBe('SPAN');
  });

  it('should support polymorphic rendering with different elements', () => {
    const elements = ['div', 'span', 'section', 'article'] as const;

    elements.forEach((element) => {
      const { container, unmount } = renderWithTheme(<Skeleton as={element} />);
      const skeleton = container.firstChild;

      expect(skeleton?.nodeName).toBe(element.toUpperCase());
      unmount();
    });
  });

  it('should forward ref correctly with polymorphic as prop', () => {
    const ref = { current: null };
    renderWithTheme(<Skeleton as="span" ref={ref} />);

    expect(ref.current).toBeInstanceOf(HTMLSpanElement);
  });

  it('should apply variant styles with polymorphic rendering', () => {
    const { container } = renderWithTheme(<Skeleton as="section" variant="circle" />);
    const skeleton = container.firstChild;

    expect(skeleton?.nodeName).toBe('SECTION');
    expect(skeleton).toBeInTheDocument();
  });
});
