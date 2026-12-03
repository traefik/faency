import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import React, { createRef } from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { TabsContainer, TabsContainerProps, TabsContent, TabsList, TabsTrigger } from './Tabs';

const renderWithTheme = (
  ui: React.ReactElement,
  themeProps: Partial<React.ComponentProps<typeof FaencyProvider>> = {},
) => render(<FaencyProvider {...themeProps}>{ui}</FaencyProvider>);

const TestTabs = (props: Partial<TabsContainerProps>) => (
  <TabsContainer defaultValue="one" data-testid="tabs" {...props}>
    <TabsList aria-label="Sections">
      <TabsTrigger value="one">One</TabsTrigger>
      <TabsTrigger value="two">Two</TabsTrigger>
      <TabsTrigger value="three" disabled>
        Three
      </TabsTrigger>
    </TabsList>
    <TabsContent value="one">First panel</TabsContent>
    <TabsContent value="two">Second panel</TabsContent>
    <TabsContent value="three">Third panel</TabsContent>
  </TabsContainer>
);

describe('Tabs', () => {
  it('should render a tablist with tabs and the default panel', () => {
    renderWithTheme(<TestTabs />);

    expect(screen.getByRole('tablist', { name: 'Sections' })).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.getByRole('tab', { name: 'One' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('First panel');
  });

  it('should render default elements', () => {
    renderWithTheme(<TestTabs />);

    expect(screen.getByTestId('tabs').tagName).toBe('DIV');
    expect(screen.getByRole('tablist').tagName).toBe('DIV');
    expect(screen.getByRole('tab', { name: 'One' }).tagName).toBe('BUTTON');
    expect(screen.getByRole('tabpanel').tagName).toBe('DIV');
  });

  it('should switch panels on click', async () => {
    renderWithTheme(<TestTabs />);

    await userEvent.click(screen.getByRole('tab', { name: 'Two' }));

    expect(screen.getByRole('tab', { name: 'Two' })).toHaveAttribute('data-state', 'active');
    expect(screen.getByRole('tab', { name: 'One' })).toHaveAttribute('data-state', 'inactive');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Second panel');
  });

  it('should move between tabs with the keyboard and skip disabled ones', async () => {
    renderWithTheme(<TestTabs />);

    await userEvent.tab();
    expect(screen.getByRole('tab', { name: 'One' })).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Two' })).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Second panel');

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'One' })).toHaveFocus();
  });

  it('should not activate a disabled tab', async () => {
    renderWithTheme(<TestTabs />);
    const disabled = screen.getByRole('tab', { name: 'Three' });

    expect(disabled).toBeDisabled();
    expect(disabled).toHaveAttribute('data-disabled');
    expect(disabled).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(disabled);
    expect(screen.getByRole('tabpanel')).toHaveTextContent('First panel');
  });

  it('should support controlled usage', async () => {
    const onValueChange = jest.fn();
    renderWithTheme(
      <TestTabs defaultValue={undefined} value="two" onValueChange={onValueChange} />,
    );

    expect(screen.getByRole('tabpanel')).toHaveTextContent('Second panel');

    await userEvent.click(screen.getByRole('tab', { name: 'One' }));
    expect(onValueChange).toHaveBeenCalledWith('one');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Second panel');
  });

  it('should render the trigger as another element with the as prop', async () => {
    const ref = createRef<HTMLDivElement>();
    renderWithTheme(
      <TabsContainer defaultValue="one">
        <TabsList aria-label="Sections">
          <TabsTrigger as="div" value="one" ref={ref}>
            One
          </TabsTrigger>
          <TabsTrigger as="div" value="two">
            Two
          </TabsTrigger>
        </TabsList>
        <TabsContent value="one">First panel</TabsContent>
        <TabsContent value="two">Second panel</TabsContent>
      </TabsContainer>,
    );

    const tab = screen.getByRole('tab', { name: 'One' });
    expect(tab.tagName).toBe('DIV');
    expect(ref.current).toBe(tab);
    expect(tab.querySelector('button')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: 'Two' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Second panel');
  });

  it('should expose a disabled tab rendered with the as prop', async () => {
    renderWithTheme(
      <TabsContainer defaultValue="one">
        <TabsList aria-label="Sections">
          <TabsTrigger as="div" value="one">
            One
          </TabsTrigger>
          <TabsTrigger as="div" value="two" disabled>
            Two
          </TabsTrigger>
        </TabsList>
        <TabsContent value="one">First panel</TabsContent>
        <TabsContent value="two">Second panel</TabsContent>
      </TabsContainer>,
    );
    const disabled = screen.getByRole('tab', { name: 'Two' });

    expect(disabled).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('tab', { name: 'One' })).not.toHaveAttribute('aria-disabled');

    await userEvent.click(disabled);
    expect(screen.getByRole('tabpanel')).toHaveTextContent('First panel');
  });

  it('should focus a clicked tab without the keyboard focus ring', () => {
    const focus = jest.spyOn(HTMLElement.prototype, 'focus');
    const onMouseDown = jest.fn();
    renderWithTheme(
      <TabsContainer defaultValue="one">
        <TabsList aria-label="Sections">
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two" onMouseDown={onMouseDown}>
            Two
          </TabsTrigger>
          <TabsTrigger value="three" disabled>
            Three
          </TabsTrigger>
        </TabsList>
      </TabsContainer>,
    );

    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Two' }));
    expect(onMouseDown).toHaveBeenCalledTimes(1);
    expect(focus).toHaveBeenCalledWith({ focusVisible: false });
    expect(screen.getByRole('tab', { name: 'Two' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Two' })).toHaveAttribute('aria-selected', 'true');

    focus.mockClear();
    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Three' }));
    expect(focus).not.toHaveBeenCalled();
    focus.mockRestore();
  });

  it('should render with custom className on every part', () => {
    renderWithTheme(
      <TabsContainer defaultValue="one" className="custom-root" data-testid="tabs">
        <TabsList className="custom-list">
          <TabsTrigger value="one" className="custom-trigger">
            One
          </TabsTrigger>
        </TabsList>
        <TabsContent value="one" className="custom-content">
          Panel
        </TabsContent>
      </TabsContainer>,
    );

    expect(screen.getByTestId('tabs').className).toContain('custom-root');
    expect(screen.getByRole('tablist').className).toContain('custom-list');
    expect(screen.getByRole('tab').className).toContain('custom-trigger');
    expect(screen.getByRole('tabpanel').className).toContain('custom-content');
  });

  it('should keep the base class next to a custom className', () => {
    const { unmount } = renderWithTheme(<TestTabs />);
    const baseClass = screen.getByRole('tab', { name: 'One' }).className;
    unmount();

    renderWithTheme(
      <TabsContainer defaultValue="one">
        <TabsList>
          <TabsTrigger value="one" className="custom-trigger">
            One
          </TabsTrigger>
        </TabsList>
      </TabsContainer>,
    );

    expect(baseClass).not.toBe('');
    expect(screen.getByRole('tab').className).toBe(`${baseClass} custom-trigger`);
  });

  it('should apply CSS prop styles on every part', () => {
    renderWithTheme(
      <TabsContainer defaultValue="one" css={{ padding: '$4' }} data-testid="tabs">
        <TabsList css={{ gap: '$2' }}>
          <TabsTrigger value="one" css={{ px: '$3' }}>
            One
          </TabsTrigger>
        </TabsList>
        <TabsContent value="one" css={{ margin: '$2' }}>
          Panel
        </TabsContent>
      </TabsContainer>,
    );

    expect(styleOf(screen.getByTestId('tabs')).padding).toBe('var(--space-4)');
    expect(styleOf(screen.getByRole('tablist')).gap).toBe('var(--space-2)');
    expect(styleOf(screen.getByRole('tab')).paddingLeft).toBe('var(--space-3)');
    expect(styleOf(screen.getByRole('tab')).paddingRight).toBe('var(--space-3)');
    expect(styleOf(screen.getByRole('tabpanel')).margin).toBe('var(--space-2)');
  });

  it('should apply custom styles via style prop', () => {
    renderWithTheme(<TestTabs style={{ backgroundColor: 'red', padding: '10px' }} />);
    const root = screen.getByTestId('tabs');

    expect(styleOf(root).backgroundColor).toBe('red');
    expect(styleOf(root).padding).toBe('10px');
  });

  it('should merge style and css props correctly', () => {
    renderWithTheme(
      <TestTabs
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      />,
    );
    const root = screen.getByTestId('tabs');

    expect(styleOf(root).padding).toBe('30px');
    expect(styleOf(root).margin).toBe('var(--space-2)');
    expect(styleOf(root).backgroundColor).toBe('blue');
  });

  it('should forward refs', () => {
    const rootRef = createRef<HTMLDivElement>();
    const listRef = createRef<HTMLDivElement>();
    const triggerRef = createRef<HTMLButtonElement>();
    const contentRef = createRef<HTMLDivElement>();
    renderWithTheme(
      <TabsContainer defaultValue="one" ref={rootRef} data-testid="tabs">
        <TabsList ref={listRef}>
          <TabsTrigger value="one" ref={triggerRef}>
            One
          </TabsTrigger>
        </TabsList>
        <TabsContent value="one" ref={contentRef}>
          Panel
        </TabsContent>
      </TabsContainer>,
    );

    expect(rootRef.current).toBe(screen.getByTestId('tabs'));
    expect(listRef.current).toBe(screen.getByRole('tablist'));
    expect(triggerRef.current).toBe(screen.getByRole('tab'));
    expect(contentRef.current).toBe(screen.getByRole('tabpanel'));
  });

  it('should pass through HTML attributes', () => {
    renderWithTheme(
      <TabsContainer defaultValue="one" id="tabs" data-testid="tabs">
        <TabsList data-testid="list">
          <TabsTrigger value="one" title="First">
            One
          </TabsTrigger>
        </TabsList>
        <TabsContent value="one" data-testid="content">
          Panel
        </TabsContent>
      </TabsContainer>,
    );

    expect(screen.getByTestId('tabs')).toHaveAttribute('id', 'tabs');
    expect(screen.getByTestId('list')).toBe(screen.getByRole('tablist'));
    expect(screen.getByRole('tab')).toHaveAttribute('title', 'First');
    expect(screen.getByTestId('content')).toBe(screen.getByRole('tabpanel'));
  });

  it('should support vertical orientation', () => {
    renderWithTheme(<TestTabs orientation="vertical" />);

    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
  });

  it('should render in light and dark themes with a primary color', () => {
    (['light', 'dark'] as const).forEach((theme) => {
      const { unmount } = renderWithTheme(<TestTabs />, {
        forcedTheme: theme,
        primaryColor: 'neon',
      });
      expect(screen.getByRole('tablist')).toBeInTheDocument();
      unmount();
    });
  });

  it('should not have accessibility violations', async () => {
    const { container } = renderWithTheme(<TestTabs />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
