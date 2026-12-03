import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import {
  NavigationContainer,
  NavigationDrawer,
  NavigationItem,
  NavigationLink,
} from './Navigation';

const renderWithTheme = (ui: React.ReactElement) => render(<FaencyProvider>{ui}</FaencyProvider>);

const RouterLink = React.forwardRef<
  HTMLAnchorElement,
  { to: string } & Omit<React.ComponentPropsWithoutRef<'a'>, 'href'>
>(({ to, ...props }, ref) => <a ref={ref} href={to} data-router-link="" {...props} />);
RouterLink.displayName = 'RouterLink';

describe('NavigationContainer', () => {
  it('should render a div by default', () => {
    const { container } = renderWithTheme(<NavigationContainer>Content</NavigationContainer>);

    expect(container.firstChild?.nodeName).toBe('DIV');
  });

  it('should render the as element', () => {
    const { container } = renderWithTheme(
      <NavigationContainer as="section">Content</NavigationContainer>,
    );

    expect(container.firstChild?.nodeName).toBe('SECTION');
  });

  it('should merge className, css and style', () => {
    const { container } = renderWithTheme(
      <NavigationContainer
        className="custom"
        css={{ p: '$4', m: '$2' }}
        style={{ padding: '30px' }}
      >
        Content
      </NavigationContainer>,
    );
    const element = container.firstChild as HTMLElement;

    expect(element).toHaveClass('custom');
    expect(styleOf(element).padding).toBe('30px');
    expect(styleOf(element).margin).toBe('var(--space-2)');
  });

  it('should forward ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    renderWithTheme(<NavigationContainer ref={ref}>Content</NavigationContainer>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});

describe('NavigationDrawer', () => {
  it('should render a nav landmark by default', () => {
    renderWithTheme(<NavigationDrawer aria-label="Main">Content</NavigationDrawer>);

    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  });

  it('should render the as element', () => {
    const { container } = renderWithTheme(<NavigationDrawer as="aside">Content</NavigationDrawer>);

    expect(container.firstChild?.nodeName).toBe('ASIDE');
  });

  it('should apply a different class per elevation', () => {
    const classNames = ([0, 1, 2, 3, 4, 5] as const).map((elevation) => {
      const { container, unmount } = renderWithTheme(
        <NavigationDrawer elevation={elevation}>Content</NavigationDrawer>,
      );
      const className = (container.firstChild as HTMLElement).className;
      unmount();
      return className;
    });

    expect(new Set(classNames).size).toBe(6);
  });

  it('should add a class for fullWidth', () => {
    const { container, rerender } = renderWithTheme(<NavigationDrawer>Content</NavigationDrawer>);
    const defaultClassName = (container.firstChild as HTMLElement).className;

    rerender(
      <FaencyProvider>
        <NavigationDrawer fullWidth>Content</NavigationDrawer>
      </FaencyProvider>,
    );

    expect((container.firstChild as HTMLElement).className).not.toBe(defaultClassName);
  });

  it('should merge className, css and style', () => {
    const { container } = renderWithTheme(
      <NavigationDrawer className="custom" css={{ height: '200px' }} style={{ width: 100 }}>
        Content
      </NavigationDrawer>,
    );
    const element = container.firstChild as HTMLElement;

    expect(element).toHaveClass('custom');
    expect(styleOf(element).height).toBe('200px');
    expect(styleOf(element).width).toBe('100px');
  });

  it('should forward ref', () => {
    const ref = React.createRef<HTMLElement>();
    renderWithTheme(<NavigationDrawer ref={ref}>Content</NavigationDrawer>);

    expect(ref.current?.nodeName).toBe('NAV');
  });
});

describe('NavigationItem', () => {
  it('should render a button of type button by default', () => {
    renderWithTheme(<NavigationItem>Menu</NavigationItem>);

    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('type', 'button');
  });

  it('should keep the type of the caller', () => {
    renderWithTheme(<NavigationItem type="submit">Send</NavigationItem>);

    expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute('type', 'submit');
  });

  it('should render a link without a type', () => {
    renderWithTheme(
      <NavigationItem as="a" href="/home">
        Home
      </NavigationItem>,
    );

    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('type');
  });

  it('should render a custom component through as', () => {
    renderWithTheme(
      <NavigationItem as={RouterLink} to="/settings" active>
        Settings
      </NavigationItem>,
    );
    const link = screen.getByRole('link', { name: 'Settings' });

    expect(link).toHaveAttribute('href', '/settings');
    expect(link).toHaveAttribute('data-router-link');
    expect(link).toHaveAttribute('aria-current', 'page');
  });

  it('should mark an active link as the current page', () => {
    renderWithTheme(
      <>
        <NavigationItem as="a" href="/home" active>
          Home
        </NavigationItem>
        <NavigationItem as="a" href="/about">
          About
        </NavigationItem>
      </>,
    );

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'About' })).not.toHaveAttribute('aria-current');
  });

  it('should not set aria-current on a button', () => {
    renderWithTheme(<NavigationItem active>Menu</NavigationItem>);

    expect(screen.getByRole('button', { name: 'Menu' })).not.toHaveAttribute('aria-current');
  });

  it('should expose the active state as a data attribute', () => {
    renderWithTheme(
      <>
        <NavigationItem active>Active</NavigationItem>
        <NavigationItem>Inactive</NavigationItem>
      </>,
    );
    const active = screen.getByRole('button', { name: 'Active' });
    const inactive = screen.getByRole('button', { name: 'Inactive' });

    expect(active).toHaveAttribute('data-active', '');
    expect(inactive).not.toHaveAttribute('data-active');
    expect(active).not.toHaveAttribute('active');
  });

  it('should render the adornments around the label', () => {
    renderWithTheme(
      <NavigationItem
        startAdornment={<svg data-testid="start" />}
        endAdornment={<span data-testid="end">99+</span>}
      >
        Settings
      </NavigationItem>,
    );
    const button = screen.getByRole('button');
    const slots = Array.from(button.children);

    expect(slots).toHaveLength(3);
    expect(slots[0]).toContainElement(screen.getByTestId('start'));
    expect(slots[1]).toHaveTextContent('Settings');
    expect(slots[2]).toContainElement(screen.getByTestId('end'));
    expect(button).not.toHaveAttribute('startAdornment');
  });

  it('should only render the label slot without adornments', () => {
    renderWithTheme(<NavigationItem>Settings</NavigationItem>);

    expect(screen.getByRole('button').children).toHaveLength(1);
  });

  it('should call onClick', async () => {
    const onClick = jest.fn();
    renderWithTheme(<NavigationItem onClick={onClick}>Menu</NavigationItem>);

    await userEvent.click(screen.getByRole('button', { name: 'Menu' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('should merge className, css and style', () => {
    renderWithTheme(
      <NavigationItem className="custom" css={{ p: '$4', m: '$2' }} style={{ padding: '30px' }}>
        Menu
      </NavigationItem>,
    );
    const button = screen.getByRole('button');

    expect(button).toHaveClass('custom');
    expect(styleOf(button).padding).toBe('30px');
    expect(styleOf(button).margin).toBe('var(--space-2)');
  });

  it('should pass HTML attributes through', () => {
    renderWithTheme(
      <NavigationItem data-testid="item" aria-label="Open menu" disabled>
        Menu
      </NavigationItem>,
    );
    const button = screen.getByTestId('item');

    expect(button).toHaveAttribute('aria-label', 'Open menu');
    expect(button).toBeDisabled();
  });

  it('should forward ref', () => {
    const ref = React.createRef<HTMLButtonElement>();
    renderWithTheme(<NavigationItem ref={ref}>Menu</NavigationItem>);

    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });
});

describe('NavigationLink', () => {
  it('should render a link and mark the active one as the current page', () => {
    renderWithTheme(
      <>
        <NavigationLink href="/home" active>
          Home
        </NavigationLink>
        <NavigationLink href="/about">About</NavigationLink>
      </>,
    );

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'About' })).not.toHaveAttribute('aria-current');
  });

  it('should keep the aria-current of the caller', () => {
    renderWithTheme(
      <NavigationLink href="/step" active aria-current="step">
        Step
      </NavigationLink>,
    );

    expect(screen.getByRole('link', { name: 'Step' })).toHaveAttribute('aria-current', 'step');
  });

  it('should forward ref', () => {
    const ref = React.createRef<HTMLAnchorElement>();
    renderWithTheme(
      <NavigationLink ref={ref} href="/home">
        Home
      </NavigationLink>,
    );

    expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
  });
});

describe('Navigation accessibility and themes', () => {
  const renderSample = () => (
    <NavigationDrawer aria-label="Main">
      <NavigationContainer>
        <NavigationLink href="/" active startAdornment={<svg aria-hidden />}>
          Dashboard
        </NavigationLink>
        <NavigationItem endAdornment={<span>3</span>}>Settings</NavigationItem>
      </NavigationContainer>
    </NavigationDrawer>
  );

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(renderSample());

    expect(await axe(container)).toHaveNoViolations();
  });

  it('should render with light and dark themes and other primary colors', () => {
    (['light', 'dark'] as const).forEach((theme) => {
      (['blue', 'neon', 'orange'] as const).forEach((primaryColor) => {
        const { unmount } = render(
          <FaencyProvider forcedTheme={theme} primaryColor={primaryColor}>
            {renderSample()}
          </FaencyProvider>,
        );

        expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
        unmount();
      });
    });
  });
});
