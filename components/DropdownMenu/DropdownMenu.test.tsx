import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import React, { createRef } from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Button } from '@/components/Button/Button';

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuContentProps,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './DropdownMenu';

const renderWithTheme = (
  ui: React.ReactElement,
  themeProps: Partial<React.ComponentProps<typeof FaencyProvider>> = {},
) => render(<FaencyProvider {...themeProps}>{ui}</FaencyProvider>);

const Menu = ({
  defaultOpen,
  contentRef,
  children,
  ...contentProps
}: DropdownMenuContentProps & {
  defaultOpen?: boolean;
  contentRef?: React.Ref<HTMLDivElement>;
}) => (
  <DropdownMenu defaultOpen={defaultOpen}>
    <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent ref={contentRef} aria-label="Actions" {...contentProps}>
        {children ?? <DropdownMenuItem>Edit</DropdownMenuItem>}
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenu>
);

describe('DropdownMenu', () => {
  it('should render a closed menu button', () => {
    renderWithTheme(<Menu />);

    const trigger = screen.getByRole('button', { name: 'Actions' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('should open on click and list the items', async () => {
    renderWithTheme(
      <Menu>
        <DropdownMenuItem>Edit</DropdownMenuItem>
        <DropdownMenuItem>Delete</DropdownMenuItem>
      </Menu>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));

    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
      'Edit',
      'Delete',
    ]);
  });

  it('should call onSelect and close when an item is chosen', async () => {
    const onSelect = jest.fn();
    renderWithTheme(
      <Menu>
        <DropdownMenuItem onSelect={onSelect}>Edit</DropdownMenuItem>
      </Menu>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit' }));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('should not select a disabled item', async () => {
    const onSelect = jest.fn();
    renderWithTheme(
      <Menu defaultOpen>
        <DropdownMenuItem disabled onSelect={onSelect}>
          Edit
        </DropdownMenuItem>
      </Menu>,
    );

    const item = screen.getByRole('menuitem', { name: 'Edit' });
    expect(item).toHaveAttribute('aria-disabled', 'true');
    expect(item).toHaveAttribute('data-disabled');

    await userEvent.click(item);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('should highlight the item with the keyboard', async () => {
    renderWithTheme(
      <Menu>
        <DropdownMenuItem>Edit</DropdownMenuItem>
        <DropdownMenuItem>Delete</DropdownMenuItem>
      </Menu>,
    );

    screen.getByRole('button', { name: 'Actions' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveAttribute('data-highlighted');

    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute('data-highlighted');
  });

  it('should render checkbox items with an indicator when checked', async () => {
    const onCheckedChange = jest.fn();
    renderWithTheme(
      <Menu defaultOpen>
        <DropdownMenuCheckboxItem checked>Show labels</DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={false} onCheckedChange={onCheckedChange}>
          Show icons
        </DropdownMenuCheckboxItem>
      </Menu>,
    );

    const checked = screen.getByRole('menuitemcheckbox', { name: 'Show labels' });
    const unchecked = screen.getByRole('menuitemcheckbox', { name: 'Show icons' });
    expect(checked).toHaveAttribute('aria-checked', 'true');
    expect(checked.querySelector('svg')).toBeInTheDocument();
    expect(unchecked).toHaveAttribute('aria-checked', 'false');
    expect(unchecked.querySelector('svg')).not.toBeInTheDocument();

    await userEvent.click(unchecked);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('should render radio items in a radio group', async () => {
    const onValueChange = jest.fn();
    renderWithTheme(
      <Menu defaultOpen>
        <DropdownMenuRadioGroup value="one" onValueChange={onValueChange}>
          <DropdownMenuRadioItem value="one">One</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="two">Two</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </Menu>,
    );

    expect(screen.getByRole('menuitemradio', { name: 'One' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getByRole('menuitemradio', { name: 'Two' })).toHaveAttribute(
      'aria-checked',
      'false',
    );

    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Two' }));
    expect(onValueChange).toHaveBeenCalledWith('two');
  });

  it('should render groups, labels and separators', () => {
    renderWithTheme(
      <Menu defaultOpen>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Account</DropdownMenuLabel>
          <DropdownMenuItem>Profile</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>Log out</DropdownMenuItem>
      </Menu>,
    );

    expect(screen.getByRole('group')).toHaveTextContent('AccountProfile');
    expect(screen.getByText('Account')).not.toHaveAttribute('role');
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('should render an item as another element with the as prop', async () => {
    const onSelect = jest.fn();
    renderWithTheme(
      <Menu defaultOpen>
        <DropdownMenuItem as="a" href="#profile" className="custom-item" onSelect={onSelect}>
          Profile
        </DropdownMenuItem>
      </Menu>,
    );

    const item = screen.getByRole('menuitem', { name: 'Profile' });
    expect(item.tagName).toBe('A');
    expect(item).toHaveAttribute('href', '#profile');
    expect(item.className).toContain('custom-item');
    expect(item.querySelector('a')).not.toBeInTheDocument();

    await userEvent.click(item);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('should render the trigger as another component with the as prop', async () => {
    const ref = createRef<HTMLButtonElement>();
    renderWithTheme(
      <DropdownMenu>
        <DropdownMenuTrigger
          as={Button}
          variant="secondary"
          ref={ref}
          className="custom-trigger"
          css={{ margin: '$2' }}
        >
          Actions
        </DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent aria-label="Actions">
            <DropdownMenuItem>Edit</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenu>,
    );

    const trigger = screen.getByRole('button', { name: 'Actions' });
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(ref.current).toBe(trigger);
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger.className).toContain('custom-trigger');
    expect(styleOf(trigger).margin).toBe('var(--space-2)');

    await userEvent.click(trigger);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('should apply the elevation prop', () => {
    const elevations = [0, 1, 2, 3, 4, 5] as const;

    elevations.forEach((elevation) => {
      const { unmount } = renderWithTheme(<Menu defaultOpen elevation={elevation} />);
      expect(screen.getByRole('menu')).toBeInTheDocument();
      unmount();
    });
  });

  it('should render with custom className', () => {
    renderWithTheme(
      <Menu defaultOpen className="custom-content">
        <DropdownMenuLabel className="custom-label">Label</DropdownMenuLabel>
        <DropdownMenuItem className="custom-item">Item</DropdownMenuItem>
        <DropdownMenuCheckboxItem className="custom-checkbox">Checkbox</DropdownMenuCheckboxItem>
        <DropdownMenuRadioGroup value="one">
          <DropdownMenuRadioItem value="one" className="custom-radio">
            Radio
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator className="custom-separator" />
      </Menu>,
    );

    expect(screen.getByRole('menu').className).toContain('custom-content');
    expect(screen.getByText('Label').className).toContain('custom-label');
    expect(screen.getByRole('menuitem').className).toContain('custom-item');
    expect(screen.getByRole('menuitemcheckbox').className).toContain('custom-checkbox');
    expect(screen.getByRole('menuitemradio').className).toContain('custom-radio');
    expect(screen.getByRole('separator').className).toContain('custom-separator');
  });

  it('should apply custom styles via style prop', () => {
    renderWithTheme(<Menu defaultOpen style={{ backgroundColor: 'red', padding: '10px' }} />);
    const menu = screen.getByRole('menu');

    expect(styleOf(menu).backgroundColor).toBe('red');
    expect(styleOf(menu).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    renderWithTheme(
      <Menu defaultOpen css={{ padding: '$4', margin: '$2' }}>
        <DropdownMenuItem css={{ padding: '$4' }}>Edit</DropdownMenuItem>
        <DropdownMenuSeparator css={{ margin: '$2' }} />
      </Menu>,
    );
    const menu = screen.getByRole('menu');

    expect(styleOf(menu).padding).toBe('var(--space-4)');
    expect(styleOf(menu).margin).toBe('var(--space-2)');
    expect(styleOf(screen.getByRole('menuitem')).padding).toBe('var(--space-4)');
    expect(styleOf(screen.getByRole('separator')).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    renderWithTheme(
      <Menu
        defaultOpen
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      />,
    );
    const menu = screen.getByRole('menu');

    expect(styleOf(menu).padding).toBe('30px');
    expect(styleOf(menu).margin).toBe('var(--space-2)');
    expect(styleOf(menu).backgroundColor).toBe('blue');
  });

  it('should forward refs', () => {
    const contentRef = createRef<HTMLDivElement>();
    const itemRef = createRef<HTMLDivElement>();
    const linkRef = createRef<HTMLAnchorElement>();
    const checkboxRef = createRef<HTMLDivElement>();
    const radioGroupRef = createRef<HTMLDivElement>();
    const radioRef = createRef<HTMLDivElement>();
    const groupRef = createRef<HTMLDivElement>();
    const labelRef = createRef<HTMLDivElement>();
    const separatorRef = createRef<HTMLDivElement>();

    renderWithTheme(
      <Menu defaultOpen contentRef={contentRef}>
        <DropdownMenuGroup ref={groupRef}>
          <DropdownMenuLabel ref={labelRef}>Label</DropdownMenuLabel>
          <DropdownMenuItem ref={itemRef}>Item</DropdownMenuItem>
          <DropdownMenuItem as="a" href="/" ref={linkRef}>
            Link
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuCheckboxItem ref={checkboxRef}>Checkbox</DropdownMenuCheckboxItem>
        <DropdownMenuRadioGroup ref={radioGroupRef}>
          <DropdownMenuRadioItem value="one" ref={radioRef}>
            Radio
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator ref={separatorRef} />
      </Menu>,
    );

    expect(contentRef.current).toBe(screen.getByRole('menu'));
    expect(groupRef.current).toBe(screen.getAllByRole('group')[0]);
    expect(labelRef.current).toBe(screen.getByText('Label'));
    expect(itemRef.current).toBe(screen.getByRole('menuitem', { name: 'Item' }));
    expect(linkRef.current).toBe(screen.getByRole('menuitem', { name: 'Link' }));
    expect(checkboxRef.current).toBe(screen.getByRole('menuitemcheckbox'));
    expect(radioGroupRef.current).toBe(screen.getAllByRole('group')[1]);
    expect(radioRef.current).toBe(screen.getByRole('menuitemradio'));
    expect(separatorRef.current).toBe(screen.getByRole('separator'));
  });

  it('should pass through HTML attributes', () => {
    renderWithTheme(
      <Menu defaultOpen data-testid="content" id="menu">
        <DropdownMenuItem data-testid="item" title="Edit the route">
          Edit
        </DropdownMenuItem>
      </Menu>,
    );

    expect(screen.getByTestId('content')).toHaveAttribute('id', 'menu');
    expect(screen.getByTestId('item')).toHaveAttribute('title', 'Edit the route');
  });

  it('should render in light and dark themes with a primary color', () => {
    (['light', 'dark'] as const).forEach((theme) => {
      const { unmount } = renderWithTheme(<Menu defaultOpen />, {
        forcedTheme: theme,
        primaryColor: 'neon',
      });
      expect(screen.getByRole('menu')).toBeInTheDocument();
      unmount();
    });
  });

  it('should not have accessibility violations, closed and open', async () => {
    const { container } = renderWithTheme(<Menu />);
    expect(await axe(container)).toHaveNoViolations();

    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    // The open menu is portalled to the body, outside any landmark of the test page.
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
  });
});
