import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import React, { createRef } from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';
import { resetWarnings } from '@/utils/warnOnce';

import { Li, Ol, Ul } from './List';

const renderWithTheme = (ui: React.ReactElement) => render(<FaencyProvider>{ui}</FaencyProvider>);

describe('Ul and Ol', () => {
  it('should render lists with the list role', () => {
    renderWithTheme(
      <>
        <Ul data-testid="ul">
          <Li>Item</Li>
        </Ul>
        <Ol data-testid="ol">
          <Li>Item</Li>
        </Ol>
      </>,
    );

    expect(screen.getByTestId('ul').tagName).toBe('UL');
    expect(screen.getByTestId('ul')).toHaveAttribute('role', 'list');
    expect(screen.getByTestId('ol').tagName).toBe('OL');
    expect(screen.getByTestId('ol')).toHaveAttribute('role', 'list');
  });

  it('should merge the className and apply css and style', () => {
    renderWithTheme(
      <>
        <Ul data-testid="ul" className="custom" css={{ p: '$2' }} style={{ opacity: 0.5 }} />
        <Ol data-testid="ol" className="custom" style={{ opacity: 0.5 }} />
      </>,
    );

    const list = screen.getByTestId('ul');
    expect(list).toHaveClass('ul', 'custom');
    expect(list).toHaveStyle({ opacity: '0.5' });
    expect(styleOf(list).padding).not.toBe('');
    expect(screen.getByTestId('ol')).toHaveClass('ol', 'custom');
  });

  it('should forward refs', () => {
    const ulRef = createRef<HTMLUListElement>();
    const olRef = createRef<HTMLOListElement>();
    renderWithTheme(
      <>
        <Ul ref={ulRef} />
        <Ol ref={olRef} />
      </>,
    );

    expect(ulRef.current).toBeInstanceOf(HTMLUListElement);
    expect(olRef.current).toBeInstanceOf(HTMLOListElement);
  });

  it('should pass HTML attributes through', () => {
    renderWithTheme(<Ol data-testid="ol" start={3} aria-label="Steps" />);

    expect(screen.getByTestId('ol')).toHaveAttribute('start', '3');
    expect(screen.getByTestId('ol')).toHaveAttribute('aria-label', 'Steps');
  });
});

describe('Li', () => {
  it('should render its content in a span outside an interactive list', () => {
    renderWithTheme(
      <Ul>
        <Li data-testid="li">Dashboard</Li>
      </Ul>,
    );

    const content = screen.getByText('Dashboard');
    expect(content.tagName).toBe('SPAN');
    expect(content).toHaveClass('itemText');
    expect(content.parentElement).toBe(screen.getByTestId('li'));
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('should render its content in a button in an interactive list', () => {
    renderWithTheme(
      <Ul interactive>
        <Li>Dashboard</Li>
      </Ul>,
    );

    const button = screen.getByRole('button', { name: 'Dashboard' });
    expect(button).toHaveClass('itemButton');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('should let nested lists inherit interactive, and override it', () => {
    renderWithTheme(
      <Ul interactive>
        <Li>
          Profile
          <Ul>
            <Li>Account</Li>
          </Ul>
          <Ol interactive={false}>
            <Li>Security</Li>
          </Ol>
        </Li>
      </Ul>,
    );

    expect(screen.getByRole('button', { name: 'Profile' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Account' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Security' })).not.toBeInTheDocument();
    expect(screen.getByText('Security').tagName).toBe('SPAN');
  });

  it('should render nested lists outside the button', () => {
    renderWithTheme(
      <Ul interactive>
        <Li data-testid="li">
          Profile
          <Ul data-testid="nested">
            <Li>Account</Li>
          </Ul>
        </Li>
      </Ul>,
    );

    const nested = screen.getByTestId('nested');
    expect(nested.parentElement).toBe(screen.getByTestId('li'));
    expect(screen.getByRole('button', { name: 'Profile' })).not.toContainElement(nested);
  });

  it('should render a nested list in a fragment outside the button', () => {
    renderWithTheme(
      <Ul interactive>
        <Li data-testid="li">
          Profile
          <>
            <Ul data-testid="nested">
              <Li>Account</Li>
            </Ul>
          </>
        </Li>
      </Ul>,
    );

    const nested = screen.getByTestId('nested');
    expect(nested.parentElement).toBe(screen.getByTestId('li'));
    expect(screen.getByRole('button', { name: 'Profile' })).not.toContainElement(nested);
  });

  describe('nested list warning', () => {
    beforeEach(() => {
      resetWarnings();
      jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    });

    afterEach(() => jest.restoreAllMocks());

    it('should warn when a component renders a nested list inside the item content', () => {
      // React also reports the button nested in a button.
      jest.spyOn(console, 'error').mockImplementation(() => undefined);
      const SubMenu = () => (
        <Ul>
          <Li>Account</Li>
        </Ul>
      );
      renderWithTheme(
        <Ul interactive>
          <Li>
            Profile
            <SubMenu />
          </Li>
        </Ul>,
      );

      expect(console.warn).toHaveBeenCalledTimes(1);
      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining('Make Ul or Ol a direct child of Li'),
      );
    });

    it('should not warn for nested lists that are direct children or in a fragment', () => {
      const SubMenuItems = () => <Li>Account</Li>;
      renderWithTheme(
        <Ul interactive>
          <Li>
            Profile
            <Ul>
              <SubMenuItems />
            </Ul>
          </Li>
          <Li>
            Settings
            <>
              <Ol>
                <Li>General</Li>
              </Ol>
            </>
          </Li>
        </Ul>,
      );

      expect(console.warn).not.toHaveBeenCalled();
    });
  });

  it('should render controls outside the button', () => {
    renderWithTheme(
      <Ul interactive>
        <Li controls={<input type="checkbox" aria-label="Select" />}>John Doe</Li>
      </Ul>,
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Select' });
    expect(checkbox.parentElement).toHaveClass('controlsWrapper');
    expect(screen.getByRole('button', { name: 'John Doe' })).not.toContainElement(checkbox);
  });

  it('should render no controls wrapper without controls', () => {
    const { container } = renderWithTheme(
      <Ul>
        <Li>Item</Li>
      </Ul>,
    );

    expect(container.querySelector('.controlsWrapper')).not.toBeInTheDocument();
  });

  it('should call the onClick of the item on a click on its button', () => {
    const onClick = jest.fn();
    renderWithTheme(
      <Ul interactive>
        <Li onClick={onClick}>Dashboard</Li>
      </Ul>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Dashboard' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('should call the onClick of the item on Enter and Space on its button', async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    renderWithTheme(
      <Ul interactive>
        <Li onClick={onClick}>Dashboard</Li>
      </Ul>,
    );

    await user.tab();
    expect(screen.getByRole('button', { name: 'Dashboard' })).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);

    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('should disable the button of an interactive item', async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    renderWithTheme(
      <Ul interactive>
        <Li disabled onClick={onClick}>
          Dashboard
        </Li>
      </Ul>,
    );

    const button = screen.getByRole('button', { name: 'Dashboard' });
    expect(button).toBeDisabled();

    await user.click(button);
    await user.tab();

    expect(button).not.toHaveFocus();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('should not set disabled on the li', () => {
    renderWithTheme(
      <Ul>
        <Li data-testid="li" disabled>
          Item
        </Li>
      </Ul>,
    );

    expect(screen.getByTestId('li')).not.toHaveAttribute('disabled');
  });

  it('should accept the elevation and flex variants', () => {
    const elevations = [0, 1, 2, 3, 4, 5] as const;
    elevations.forEach((elevation) => {
      const { unmount } = renderWithTheme(
        <Ul>
          <Li
            data-testid="li"
            elevation={elevation}
            align="start"
            justify="space-between"
            direction="column"
            gap={3}
            wrap="wrap"
          >
            Item
          </Li>
        </Ul>,
      );
      expect(screen.getByTestId('li')).toBeInTheDocument();
      unmount();
    });
  });

  it('should merge the className and apply css and style', () => {
    renderWithTheme(
      <Ul>
        <Li data-testid="li" className="custom" css={{ m: '$3' }} style={{ opacity: 0.5 }}>
          Item
        </Li>
      </Ul>,
    );

    const item = screen.getByTestId('li');
    expect(item).toHaveClass('custom');
    expect(item).toHaveStyle({ opacity: '0.5' });
    expect(styleOf(item).margin).not.toBe('');
  });

  it('should forward its ref to the li', () => {
    const ref = createRef<HTMLLIElement>();
    renderWithTheme(
      <Ul>
        <Li ref={ref}>Item</Li>
      </Ul>,
    );

    expect(ref.current).toBeInstanceOf(HTMLLIElement);
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(
      <>
        <Ul>
          <Li>
            Profile
            <Ul>
              <Li>Account</Li>
            </Ul>
          </Li>
        </Ul>
        <Ol interactive>
          <Li controls={<input type="checkbox" aria-label="Select" />}>Dashboard</Li>
        </Ol>
      </>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });

  it('should render in the light and dark themes and with other primary colors', () => {
    const themes = [
      { defaultTheme: 'light', primaryColor: 'blue' },
      { defaultTheme: 'dark', primaryColor: 'neon' },
      { defaultTheme: 'dark', primaryColor: 'orange' },
    ] as const;
    themes.forEach((theme) => {
      const { unmount } = render(
        <FaencyProvider {...theme}>
          <Ul interactive>
            <Li>Item</Li>
          </Ul>
        </FaencyProvider>,
      );
      expect(screen.getByRole('button', { name: 'Item' })).toBeInTheDocument();
      unmount();
    });
  });
});

describe('Li numeric variants', () => {
  it('should pass a numeric elevation and gap to the recipes as their string keys', () => {
    const { container } = renderWithTheme(
      <Ul interactive>
        <Li elevation={2} gap={2}>
          Item
        </Li>
      </Ul>,
    );

    expect(container.innerHTML).toContain('elevation-string-2');
    expect(container.innerHTML).toContain('gap-string-2');
  });
});
