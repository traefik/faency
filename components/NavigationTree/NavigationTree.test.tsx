import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { FaencyProvider } from '@/styles/themeContext';

jest.mock('./NavigationTree.css', () => ({
  navigationTreeNested: 'navigationTreeNested',
  navigationTreeItemExpandable: 'navigationTreeItemExpandable',
  navigationTreeItemFullWidth: 'navigationTreeItemFullWidth',
  navigationTreeLabel: 'navigationTreeLabel',
  navigationTreeLabelIndented: 'navigationTreeLabelIndented',
  navigationTreeDepth: 'var(--tree-depth)',
}));

import { styleOf } from '@/styles/styleOf';

import {
  NavigationTreeContainer,
  NavigationTreeDrawer,
  NavigationTreeItem,
} from './NavigationTree';

const renderWithTheme = (ui: React.ReactElement) => render(<FaencyProvider>{ui}</FaencyProvider>);

const RouterLink = React.forwardRef<
  HTMLAnchorElement,
  { to: string } & Omit<React.ComponentPropsWithoutRef<'a'>, 'href'>
>(({ to, ...props }, ref) => <a ref={ref} href={to} {...props} />);
RouterLink.displayName = 'RouterLink';

describe('NavigationTree', () => {
  it('renders items with their labels and subtitles', () => {
    renderWithTheme(
      <NavigationTreeContainer>
        <NavigationTreeItem label="One" subtitle="/one" />
        <NavigationTreeItem label="Two" />
      </NavigationTreeContainer>,
    );

    expect(screen.getByRole('button', { name: /One/ })).toHaveTextContent('/one');
    expect(screen.getByRole('button', { name: /Two/ })).toBeInTheDocument();
  });

  it('renders a non-string label as is', () => {
    renderWithTheme(<NavigationTreeItem label={<strong>Bold</strong>} />);

    expect(screen.getByText('Bold').nodeName).toBe('STRONG');
  });

  it('toggles nested children, aria-expanded and aria-controls when an expandable item is clicked', () => {
    renderWithTheme(
      <NavigationTreeContainer>
        <NavigationTreeItem label="Parent">
          <NavigationTreeItem label="Child" />
        </NavigationTreeItem>
      </NavigationTreeContainer>,
    );
    const parent = screen.getByRole('button', { name: /Parent/ });

    expect(parent).toHaveAttribute('aria-expanded', 'false');
    expect(parent).not.toHaveAttribute('aria-controls');
    expect(screen.queryByRole('button', { name: /Child/ })).not.toBeInTheDocument();

    fireEvent.click(parent);
    expect(parent).toHaveAttribute('aria-expanded', 'true');
    const child = screen.getByRole('button', { name: /Child/ });
    expect(child.parentElement?.parentElement).toHaveAttribute(
      'id',
      parent.getAttribute('aria-controls'),
    );

    fireEvent.click(parent);
    expect(screen.queryByRole('button', { name: /Child/ })).not.toBeInTheDocument();
    expect(parent).not.toHaveAttribute('aria-controls');
  });

  it('does not set aria-expanded on a leaf item', () => {
    renderWithTheme(<NavigationTreeItem label="Leaf" />);

    expect(screen.getByRole('button', { name: /Leaf/ })).not.toHaveAttribute('aria-expanded');
  });

  it('starts expanded with defaultExpanded', () => {
    renderWithTheme(
      <NavigationTreeItem label="Parent" defaultExpanded>
        <NavigationTreeItem label="Child" />
      </NavigationTreeItem>,
    );

    expect(screen.getByRole('button', { name: /Child/ })).toBeInTheDocument();
  });

  it('calls onClick for a leaf item, and after toggling for an expandable item', () => {
    const onLeafClick = jest.fn();
    const onParentClick = jest.fn();

    renderWithTheme(
      <NavigationTreeContainer>
        <NavigationTreeItem label="Leaf" onClick={onLeafClick} />
        <NavigationTreeItem label="Parent" onClick={onParentClick}>
          <NavigationTreeItem label="Child" />
        </NavigationTreeItem>
      </NavigationTreeContainer>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Leaf/ }));
    expect(onLeafClick).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Parent/ }));
    expect(onParentClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: /Child/ })).toBeInTheDocument();
  });

  it('inherits the container icons on expandable items, including collapse after expanding', () => {
    renderWithTheme(
      <NavigationTreeContainer
        defaultExpandIcon={<span data-testid="ctx-expand-icon" />}
        defaultCollapseIcon={<span data-testid="ctx-collapse-icon" />}
      >
        <NavigationTreeItem label="Parent">
          <NavigationTreeItem label="Child" />
        </NavigationTreeItem>
      </NavigationTreeContainer>,
    );

    expect(screen.getByTestId('ctx-expand-icon')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Parent/ }));
    expect(screen.getByTestId('ctx-collapse-icon')).toBeInTheDocument();
  });

  it('propagates the container context through non-tree wrappers to descendant items', () => {
    renderWithTheme(
      <NavigationTreeContainer defaultExpandIcon={<span data-testid="ctx-expand-icon" />}>
        <div>
          <NavigationTreeItem label="Wrapped">
            <NavigationTreeItem label="Child" />
          </NavigationTreeItem>
        </div>
      </NavigationTreeContainer>,
    );

    expect(screen.getByTestId('ctx-expand-icon')).toBeInTheDocument();
  });

  it('passes the icons down to nested items', () => {
    renderWithTheme(
      <NavigationTreeContainer defaultExpandIcon={<span data-testid="ctx-expand-icon" />}>
        <NavigationTreeItem label="Parent" defaultExpanded>
          <NavigationTreeItem label="Child">
            <NavigationTreeItem label="Grandchild" />
          </NavigationTreeItem>
        </NavigationTreeItem>
      </NavigationTreeContainer>,
    );

    expect(screen.getAllByTestId('ctx-expand-icon')).toHaveLength(1);
    expect(screen.getByRole('button', { name: /Child/ })).toContainElement(
      screen.getByTestId('ctx-expand-icon'),
    );
  });

  it('lets per-item and custom icon props override the inherited icon', () => {
    renderWithTheme(
      <NavigationTreeContainer defaultExpandIcon={<span data-testid="ctx-expand-icon" />}>
        <NavigationTreeItem
          label="Default"
          defaultExpandIcon={<span data-testid="item-expand-icon" />}
        >
          <NavigationTreeItem label="Child" />
        </NavigationTreeItem>
        <NavigationTreeItem
          label="Custom"
          customExpandIcon={<span data-testid="custom-expand-icon" />}
        >
          <NavigationTreeItem label="Child" />
        </NavigationTreeItem>
      </NavigationTreeContainer>,
    );

    expect(screen.getByTestId('item-expand-icon')).toBeInTheDocument();
    expect(screen.getByTestId('custom-expand-icon')).toBeInTheDocument();
    expect(screen.queryByTestId('ctx-expand-icon')).not.toBeInTheDocument();
  });

  it('prefers the startAdornment over the expand icon', () => {
    renderWithTheme(
      <NavigationTreeItem
        label="Parent"
        startAdornment={<span data-testid="adornment" />}
        defaultExpandIcon={<span data-testid="expand-icon" />}
      >
        <NavigationTreeItem label="Child" />
      </NavigationTreeItem>,
    );

    expect(screen.getByTestId('adornment')).toBeInTheDocument();
    expect(screen.queryByTestId('expand-icon')).not.toBeInTheDocument();
  });

  it('indents nested items with the container padding by default', () => {
    renderWithTheme(
      <NavigationTreeItem label="Parent" defaultExpanded>
        <NavigationTreeItem label="Child" />
      </NavigationTreeItem>,
    );
    const child = screen.getByRole('button', { name: /Child/ });

    expect(styleOf(child).paddingLeft).toBe('');
    expect(child.parentElement?.parentElement).toHaveClass('navigationTreeNested');
  });

  it('indents the item content by depth in full width', () => {
    renderWithTheme(
      <NavigationTreeDrawer fullWidth>
        <NavigationTreeContainer>
          <NavigationTreeItem label="Parent" defaultExpanded>
            <NavigationTreeItem label="Child" defaultExpanded>
              <NavigationTreeItem label="Grandchild" />
            </NavigationTreeItem>
          </NavigationTreeItem>
        </NavigationTreeContainer>
      </NavigationTreeDrawer>,
    );
    const depthOf = (name: RegExp) =>
      screen.getByRole('button', { name }).style.getPropertyValue('--tree-depth');

    expect(depthOf(/Parent/)).toBe('0');
    expect(depthOf(/^Child/)).toBe('1');
    expect(depthOf(/Grandchild/)).toBe('2');
    ['Parent', 'Child', 'Grandchild'].forEach((name) => {
      expect(screen.getByRole('button', { name: new RegExp(`^${name}`) })).toHaveClass(
        'navigationTreeItemFullWidth',
      );
    });
    expect(
      screen.getByRole('button', { name: /Grandchild/ }).parentElement?.parentElement,
    ).not.toHaveClass('navigationTreeNested');
  });

  it('lets the css prop override the full width indent', () => {
    renderWithTheme(
      <NavigationTreeDrawer fullWidth>
        <NavigationTreeItem label="Item" css={{ paddingLeft: '4px' }} />
      </NavigationTreeDrawer>,
    );

    expect(styleOf(screen.getByRole('button', { name: /Item/ })).paddingLeft).toBe('4px');
  });

  it('lets an item opt out of full width', () => {
    renderWithTheme(
      <NavigationTreeDrawer fullWidth>
        <NavigationTreeItem label="Item" fullWidth={false} />
      </NavigationTreeDrawer>,
    );

    const item = screen.getByRole('button', { name: /Item/ });
    expect(styleOf(item).paddingLeft).toBe('');
    expect(item).not.toHaveClass('navigationTreeItemFullWidth');
  });

  it('passes the navigation item props through', () => {
    renderWithTheme(
      <NavigationTreeItem
        as={RouterLink}
        to="/settings"
        label="Settings"
        active
        className="custom"
        data-testid="item"
      />,
    );
    const link = screen.getByRole('link', { name: /Settings/ });

    expect(link).toHaveAttribute('href', '/settings');
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveAttribute('data-active', '');
    expect(link).toHaveClass('custom');
    expect(link).toHaveAttribute('data-testid', 'item');
  });

  it('forwards refs', () => {
    const itemRef = React.createRef<HTMLButtonElement>();
    const containerRef = React.createRef<HTMLDivElement>();
    const drawerRef = React.createRef<HTMLElement>();

    renderWithTheme(
      <NavigationTreeDrawer ref={drawerRef}>
        <NavigationTreeContainer ref={containerRef}>
          <NavigationTreeItem ref={itemRef} label="Item" />
        </NavigationTreeContainer>
      </NavigationTreeDrawer>,
    );

    expect(drawerRef.current?.nodeName).toBe('NAV');
    expect(containerRef.current).toBeInstanceOf(HTMLDivElement);
    expect(itemRef.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('merges css and style on the container and drawer', () => {
    renderWithTheme(
      <NavigationTreeDrawer data-testid="drawer" css={{ height: '200px' }} elevation={2}>
        <NavigationTreeContainer data-testid="container" style={{ margin: '4px' }}>
          <NavigationTreeItem label="Item" />
        </NavigationTreeContainer>
      </NavigationTreeDrawer>,
    );

    expect(styleOf(screen.getByTestId('drawer')).height).toBe('200px');
    expect(styleOf(screen.getByTestId('container')).margin).toBe('4px');
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithTheme(
      <NavigationTreeDrawer aria-label="Tree">
        <NavigationTreeContainer>
          <NavigationTreeItem label="Parent" subtitle="/parent" defaultExpanded>
            <NavigationTreeItem label="Child" />
          </NavigationTreeItem>
          <NavigationTreeItem label="Leaf" />
        </NavigationTreeContainer>
      </NavigationTreeDrawer>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders with light and dark themes', () => {
    (['light', 'dark'] as const).forEach((theme) => {
      const { unmount } = render(
        <FaencyProvider forcedTheme={theme} primaryColor="neon">
          <NavigationTreeDrawer fullWidth>
            <NavigationTreeItem label="Item" active />
          </NavigationTreeDrawer>
        </FaencyProvider>,
      );

      expect(screen.getByRole('button', { name: /Item/ })).toBeInTheDocument();
      unmount();
    });
  });
});
