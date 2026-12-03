import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Button } from './Button';

describe('Button', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render as button element by default', () => {
    const { getByRole } = renderWithTheme(<Button>Click me</Button>);
    const button = getByRole('button');

    expect(button.nodeName).toBe('BUTTON');
    expect(button).toHaveTextContent('Click me');
  });

  it('should render with custom className', () => {
    const { getByRole } = renderWithTheme(<Button className="custom-button">Button</Button>);
    const button = getByRole('button');

    expect(button.className).toContain('custom-button');
  });

  it('should apply size prop', () => {
    const sizes = ['small', 'medium', 'large'] as const;

    sizes.forEach((size) => {
      const { getByRole, unmount } = renderWithTheme(<Button size={size}>Button</Button>);
      expect(getByRole('button')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply variant prop', () => {
    const variants = ['primary', 'secondary'] as const;

    variants.forEach((variant) => {
      const { getByRole, unmount } = renderWithTheme(<Button variant={variant}>Button</Button>);
      expect(getByRole('button')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply state prop', () => {
    const states = ['active', 'waiting'] as const;

    states.forEach((state) => {
      const { getByRole, unmount } = renderWithTheme(<Button state={state}>Button</Button>);
      expect(getByRole('button')).toBeInTheDocument();
      unmount();
    });
  });

  it('marks a waiting button as busy', () => {
    const { getAllByRole } = renderWithTheme(
      <>
        <Button state="waiting">Saving</Button>
        <Button state="active">Saved</Button>
      </>,
    );
    const [waiting, active] = getAllByRole('button');

    expect(waiting).toHaveAttribute('aria-busy', 'true');
    expect(active).not.toHaveAttribute('aria-busy');
  });

  it('should apply ghost prop', () => {
    const { getByRole } = renderWithTheme(<Button ghost>Button</Button>);
    expect(getByRole('button')).toBeInTheDocument();
  });

  it('should apply rounded prop', () => {
    const { getByRole } = renderWithTheme(<Button rounded>Button</Button>);
    expect(getByRole('button')).toBeInTheDocument();
  });

  it('should combine multiple variant props', () => {
    const { getByRole } = renderWithTheme(
      <Button size="large" variant="primary" state="active" ghost rounded>
        Button
      </Button>,
    );
    expect(getByRole('button')).toBeInTheDocument();
  });

  it('should apply custom styles via style prop', () => {
    const { getByRole } = renderWithTheme(
      <Button style={{ backgroundColor: 'red', padding: '10px' }}>Button</Button>,
    );
    const button = getByRole('button');

    expect(styleOf(button).backgroundColor).toBe('red');
    expect(styleOf(button).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    const { getByRole } = renderWithTheme(
      <Button css={{ padding: '$4', margin: '$2' }}>Button</Button>,
    );
    const button = getByRole('button');

    expect(styleOf(button).padding).toBe('var(--space-4)');
    expect(styleOf(button).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { getByRole } = renderWithTheme(
      <Button
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      >
        Button
      </Button>,
    );
    const button = getByRole('button');

    expect(styleOf(button).backgroundColor).toBe('blue');
    expect(styleOf(button).padding).toBe('30px');
    expect(styleOf(button).margin).toBe('var(--space-2)');
  });

  it('should render polymorphically as different element', () => {
    const { container } = renderWithTheme(
      <Button as="a" href="https://traefik.io">
        Link Button
      </Button>,
    );
    const link = container.querySelector('a');

    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', 'https://traefik.io');
    expect(link).toHaveTextContent('Link Button');
  });

  it('should forward ref correctly', () => {
    const ref = React.createRef<HTMLButtonElement>();
    renderWithTheme(<Button ref={ref}>Button</Button>);

    expect(ref.current).not.toBeNull();
    expect(ref.current?.nodeName).toBe('BUTTON');
  });

  it('should pass through HTML attributes', () => {
    const { getByRole } = renderWithTheme(
      <Button data-testid="test-button" aria-label="Test Button">
        Button
      </Button>,
    );
    const button = getByRole('button');

    expect(button.getAttribute('data-testid')).toBe('test-button');
    expect(button.getAttribute('aria-label')).toBe('Test Button');
  });

  it('should handle disabled state', () => {
    const { getByRole } = renderWithTheme(<Button disabled>Button</Button>);
    const button = getByRole('button') as HTMLButtonElement;

    expect(button.disabled).toBe(true);
  });

  it('should handle onClick event', () => {
    const handleClick = jest.fn();
    const { getByRole } = renderWithTheme(<Button onClick={handleClick}>Button</Button>);
    const button = getByRole('button');

    button.click();
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<Button>Accessible Button</Button>);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { getByRole } = render(
      <FaencyProvider defaultTheme="light">
        <Button>Light Button</Button>
      </FaencyProvider>,
    );

    expect(getByRole('button')).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { getByRole } = render(
      <FaencyProvider defaultTheme="dark">
        <Button>Dark Button</Button>
      </FaencyProvider>,
    );

    expect(getByRole('button')).toBeInTheDocument();
  });

  it('should work with different primary colors', () => {
    const colors = ['neon', 'blue', 'orange', 'red', 'green'] as const;

    colors.forEach((color) => {
      const { getByRole, unmount } = render(
        <FaencyProvider primaryColor={color}>
          <Button>Button</Button>
        </FaencyProvider>,
      );

      expect(getByRole('button')).toBeInTheDocument();
      unmount();
    });
  });
});
