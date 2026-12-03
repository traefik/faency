import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { IconButton } from './IconButton';

describe('IconButton', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  const TestIcon = () => <span data-testid="icon">Icon</span>;

  it('should render as button element by default', () => {
    const { getByRole, getByTestId } = renderWithTheme(
      <IconButton>
        <TestIcon />
      </IconButton>,
    );
    const button = getByRole('button');

    expect(button.nodeName).toBe('BUTTON');
    expect(getByTestId('icon')).toBeInTheDocument();
  });

  it('should render with custom className', () => {
    const { getByRole } = renderWithTheme(
      <IconButton className="custom-icon-button">
        <TestIcon />
      </IconButton>,
    );
    const button = getByRole('button');

    expect(button.className).toContain('custom-icon-button');
  });

  it('should apply size prop', () => {
    const sizes = ['1', '2', '3', '4'] as const;

    sizes.forEach((size) => {
      const { getByRole, unmount } = renderWithTheme(
        <IconButton size={size}>
          <TestIcon />
        </IconButton>,
      );
      expect(getByRole('button')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply variant prop', () => {
    const variants = ['default', 'primary', 'red', 'green', 'orange', 'contrast'] as const;

    variants.forEach((variant) => {
      const { getByRole, unmount } = renderWithTheme(
        <IconButton variant={variant}>
          <TestIcon />
        </IconButton>,
      );
      expect(getByRole('button')).toBeInTheDocument();
      unmount();
    });
  });

  it('should combine multiple variant props', () => {
    const { getByRole } = renderWithTheme(
      <IconButton size="3" variant="contrast">
        <TestIcon />
      </IconButton>,
    );
    expect(getByRole('button')).toBeInTheDocument();
  });

  it('should apply custom styles via style prop', () => {
    const { getByRole } = renderWithTheme(
      <IconButton style={{ backgroundColor: 'red', padding: '10px' }}>
        <TestIcon />
      </IconButton>,
    );
    const button = getByRole('button');

    expect(styleOf(button).backgroundColor).toBe('red');
    expect(styleOf(button).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    const { getByRole } = renderWithTheme(
      <IconButton css={{ padding: '$4', margin: '$2' }}>
        <TestIcon />
      </IconButton>,
    );
    const button = getByRole('button');

    expect(styleOf(button).padding).toBe('var(--space-4)');
    expect(styleOf(button).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { getByRole } = renderWithTheme(
      <IconButton
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      >
        <TestIcon />
      </IconButton>,
    );
    const button = getByRole('button');

    expect(styleOf(button).backgroundColor).toBe('blue');
    expect(styleOf(button).padding).toBe('30px');
    expect(styleOf(button).margin).toBe('var(--space-2)');
  });

  it('should render polymorphically as different element', () => {
    const { container } = renderWithTheme(
      <IconButton as="a" href="https://traefik.io">
        <TestIcon />
      </IconButton>,
    );
    const link = container.querySelector('a');

    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', 'https://traefik.io');
  });

  it('should forward ref correctly', () => {
    const ref = React.createRef<HTMLButtonElement>();
    renderWithTheme(
      <IconButton ref={ref}>
        <TestIcon />
      </IconButton>,
    );

    expect(ref.current).not.toBeNull();
    expect(ref.current?.nodeName).toBe('BUTTON');
  });

  it('should pass through HTML attributes', () => {
    const { getByRole } = renderWithTheme(
      <IconButton data-testid="test-icon-button" aria-label="Test Icon Button">
        <TestIcon />
      </IconButton>,
    );
    const button = getByRole('button');

    expect(button.getAttribute('data-testid')).toBe('test-icon-button');
    expect(button.getAttribute('aria-label')).toBe('Test Icon Button');
  });

  it('should handle disabled state', () => {
    const { getByRole } = renderWithTheme(
      <IconButton disabled>
        <TestIcon />
      </IconButton>,
    );
    const button = getByRole('button') as HTMLButtonElement;

    expect(button.disabled).toBe(true);
  });

  it('should handle onClick event', () => {
    const handleClick = jest.fn();
    const { getByRole } = renderWithTheme(
      <IconButton onClick={handleClick}>
        <TestIcon />
      </IconButton>,
    );
    const button = getByRole('button');

    button.click();
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should have no accessibility violations with aria-label', async () => {
    const { container } = renderWithTheme(
      <IconButton aria-label="Icon Button">
        <TestIcon />
      </IconButton>,
    );
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { getByRole } = render(
      <FaencyProvider defaultTheme="light">
        <IconButton>
          <TestIcon />
        </IconButton>
      </FaencyProvider>,
    );

    expect(getByRole('button')).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { getByRole } = render(
      <FaencyProvider defaultTheme="dark">
        <IconButton>
          <TestIcon />
        </IconButton>
      </FaencyProvider>,
    );

    expect(getByRole('button')).toBeInTheDocument();
  });

  it('should work with different primary colors', () => {
    const colors = ['neon', 'blue', 'orange', 'red', 'green'] as const;

    colors.forEach((color) => {
      const { getByRole, unmount } = render(
        <FaencyProvider primaryColor={color}>
          <IconButton>
            <TestIcon />
          </IconButton>
        </FaencyProvider>,
      );

      expect(getByRole('button')).toBeInTheDocument();
      unmount();
    });
  });

  it('should treat a numeric size like its string key', () => {
    const { container: numeric } = renderWithTheme(<IconButton size={2} aria-label="Icon" />);
    const { container: string } = renderWithTheme(<IconButton size="2" aria-label="Icon" />);

    expect(numeric.innerHTML).toContain('size-string-2');
    expect(numeric.innerHTML).toBe(string.innerHTML);
  });
});
