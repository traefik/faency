import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import React, { createRef } from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { NavigationLink } from '@/components/Navigation/Navigation';

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuContentProps,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from './NavigationMenu';

const renderWithTheme = (
  ui: React.ReactElement,
  themeProps: Partial<React.ComponentProps<typeof FaencyProvider>> = {},
) => render(<FaencyProvider {...themeProps}>{ui}</FaencyProvider>);

const TestMenu = ({
  defaultValue,
  contentRef,
  ...contentProps
}: Partial<NavigationMenuContentProps> & {
  defaultValue?: string;
  contentRef?: React.Ref<HTMLDivElement>;
}) => (
  <NavigationMenu defaultValue={defaultValue} aria-label="Main">
    <NavigationMenuList>
      <NavigationMenuItem value="docs">
        <NavigationMenuTrigger>Docs</NavigationMenuTrigger>
        <NavigationMenuContent ref={contentRef} data-testid="content" {...contentProps}>
          <NavigationMenuLink href="/guides">Guides</NavigationMenuLink>
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
);

describe('NavigationMenu', () => {
  it('should render a navigation landmark with a closed trigger', () => {
    renderWithTheme(<TestMenu />);

    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getByRole('listitem')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Docs' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByTestId('content')).not.toBeInTheDocument();
  });

  it('should open and close the content on trigger click', () => {
    renderWithTheme(<TestMenu />);
    const trigger = screen.getByRole('button', { name: 'Docs' });

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Guides' })).toHaveAttribute('href', '/guides');

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('should apply the elevation prop', () => {
    const elevations = [0, 1, 2, 3, 4, 5] as const;

    elevations.forEach((elevation) => {
      const { unmount } = renderWithTheme(<TestMenu defaultValue="docs" elevation={elevation} />);
      expect(screen.getByTestId('content')).toBeInTheDocument();
      unmount();
    });
  });

  it('should mark an active link and call onSelect', () => {
    const onSelect = jest.fn();
    renderWithTheme(
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuLink href="/home" active onSelect={onSelect}>
              Home
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );
    const link = screen.getByRole('link', { name: 'Home' });

    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveAttribute('data-active', '');

    fireEvent.click(link);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('should render parts as other elements and components with the as prop', () => {
    const triggerRef = createRef<HTMLAnchorElement>();
    const linkRef = createRef<HTMLAnchorElement>();
    renderWithTheme(
      <NavigationMenu defaultValue="docs">
        <NavigationMenuList as="ol" data-testid="list">
          <NavigationMenuItem value="docs" as="li" data-testid="item">
            <NavigationMenuTrigger as="span" ref={triggerRef} className="custom-trigger">
              Docs
            </NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink as={NavigationLink} href="/guides" active ref={linkRef}>
                Guides
              </NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );

    expect(screen.getByTestId('list').tagName).toBe('OL');
    const trigger = screen.getByText('Docs');
    expect(trigger.tagName).toBe('SPAN');
    expect(triggerRef.current).toBe(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(trigger.className).toContain('custom-trigger');

    const link = screen.getByRole('link', { name: 'Guides' });
    expect(linkRef.current).toBe(link);
    expect(link).toHaveAttribute('href', '/guides');
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveAttribute('data-active', '');
    expect(link.querySelector('a')).not.toBeInTheDocument();
  });

  it('should render the content inside the viewport', () => {
    renderWithTheme(
      <NavigationMenu defaultValue="docs">
        <NavigationMenuList>
          <NavigationMenuItem value="docs">
            <NavigationMenuTrigger>Docs</NavigationMenuTrigger>
            <NavigationMenuContent>Guides</NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
        <NavigationMenuViewport data-testid="viewport" css={{ margin: '$2' }} />
      </NavigationMenu>,
    );

    expect(styleOf(screen.getByTestId('viewport')).margin).toBe('var(--space-2)');
    expect(screen.getByTestId('viewport')).toHaveTextContent('Guides');
  });

  it('should render with custom className', () => {
    renderWithTheme(<TestMenu defaultValue="docs" className="custom-content" />);

    expect(screen.getByTestId('content').className).toContain('custom-content');
  });

  it('should apply custom styles via style prop', () => {
    renderWithTheme(
      <TestMenu defaultValue="docs" style={{ backgroundColor: 'red', padding: '10px' }} />,
    );
    const content = screen.getByTestId('content');

    expect(styleOf(content).backgroundColor).toBe('red');
    expect(styleOf(content).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    renderWithTheme(<TestMenu defaultValue="docs" css={{ padding: '$4', margin: '$2' }} />);
    const content = screen.getByTestId('content');

    expect(styleOf(content).padding).toBe('var(--space-4)');
    expect(styleOf(content).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    renderWithTheme(
      <TestMenu
        defaultValue="docs"
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      />,
    );
    const content = screen.getByTestId('content');

    expect(styleOf(content).padding).toBe('30px');
    expect(styleOf(content).margin).toBe('var(--space-2)');
    expect(styleOf(content).backgroundColor).toBe('blue');
  });

  it('should apply css to the root', () => {
    renderWithTheme(
      <NavigationMenu css={{ padding: '$2' }} style={{ margin: '4px' }}>
        <NavigationMenuList />
      </NavigationMenu>,
    );
    const root = screen.getByRole('navigation');

    expect(styleOf(root).padding).toBe('var(--space-2)');
    expect(styleOf(root).margin).toBe('4px');
  });

  it('should forward refs', () => {
    const rootRef = createRef<HTMLElement>();
    const listRef = createRef<HTMLUListElement>();
    const itemRef = createRef<HTMLLIElement>();
    const contentRef = createRef<HTMLDivElement>();
    renderWithTheme(
      <NavigationMenu ref={rootRef} defaultValue="docs">
        <NavigationMenuList ref={listRef}>
          <NavigationMenuItem ref={itemRef} value="docs">
            <NavigationMenuTrigger>Docs</NavigationMenuTrigger>
            <NavigationMenuContent ref={contentRef}>Guides</NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );

    expect(rootRef.current).toBe(screen.getByRole('navigation'));
    expect(listRef.current).toBe(screen.getByRole('list'));
    expect(itemRef.current).toBe(screen.getByRole('listitem'));
    expect(contentRef.current).toHaveTextContent('Guides');
  });

  it('should pass through HTML attributes', () => {
    renderWithTheme(<TestMenu defaultValue="docs" id="docs-menu" />);

    expect(screen.getByTestId('content')).toHaveAttribute('id', 'docs-menu');
  });

  it('should render in light and dark themes with a primary color', () => {
    (['light', 'dark'] as const).forEach((theme) => {
      const { unmount } = renderWithTheme(<TestMenu defaultValue="docs" />, {
        forcedTheme: theme,
        primaryColor: 'neon',
      });
      expect(screen.getByTestId('content')).toBeInTheDocument();
      unmount();
    });
  });

  it('should not have accessibility violations, closed and open', async () => {
    const { container, unmount } = renderWithTheme(<TestMenu />);
    expect(await axe(container)).toHaveNoViolations();
    unmount();

    const open = renderWithTheme(<TestMenu defaultValue="docs" />);
    expect(await axe(open.container)).toHaveNoViolations();
  });
});
