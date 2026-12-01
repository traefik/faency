import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import React, { createRef } from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Field } from '@/components/Field/Field';

import {
  Select,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectProps,
  SelectSeparator,
} from './Select';

const renderWithTheme = (ui: React.ReactElement) => render(<FaencyProvider>{ui}</FaencyProvider>);

const Types = (props: Partial<SelectProps>) => (
  <Select aria-label="Type" placeholder="Pick a type" {...props}>
    <SelectItem value="http">HTTP</SelectItem>
    <SelectItem value="grpc" description="Over HTTP/2">
      gRPC <span data-testid="badge">beta</span>
    </SelectItem>
    <SelectItem value="tcp">TCP</SelectItem>
    <SelectItem value="udp" disabled>
      UDP
    </SelectItem>
  </Select>
);

const open = async () => {
  await userEvent.click(screen.getByRole('combobox'));
  return screen.getByRole('listbox');
};

describe('Select', () => {
  const { scrollIntoView, hasPointerCapture, releasePointerCapture } = Element.prototype;

  beforeAll(() => {
    // jsdom lacks these, and Radix Select calls them while opening.
    Element.prototype.scrollIntoView = () => {};
    Element.prototype.hasPointerCapture = () => false;
    Element.prototype.releasePointerCapture = () => {};
  });

  afterAll(() => {
    Object.assign(Element.prototype, {
      scrollIntoView,
      hasPointerCapture,
      releasePointerCapture,
    });
  });

  it('should render a closed combobox button with the placeholder', () => {
    renderWithTheme(<Types />);

    const trigger = screen.getByRole('combobox', { name: 'Type' });
    expect(trigger.tagName).toBe('BUTTON');
    expect(trigger).toHaveAttribute('type', 'button');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveTextContent('Pick a type');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('should accept every variant', () => {
    const variants = [
      { size: 'small' },
      { size: 'medium' },
      { size: 'large' },
      { variant: 'ghost' },
      { state: 'invalid' },
    ] as const;
    variants.forEach((props) => {
      const { unmount } = renderWithTheme(<Types {...props} />);
      expect(screen.getByRole('combobox')).toBeInTheDocument();
      unmount();
    });
  });

  it('should merge a custom className on the trigger', () => {
    renderWithTheme(<Types className="custom" />);

    expect(screen.getByRole('combobox')).toHaveClass('custom');
  });

  it('should apply custom styles via style prop', () => {
    renderWithTheme(<Types style={{ backgroundColor: 'red', padding: '10px' }} />);

    const trigger = screen.getByRole('combobox');
    expect(styleOf(trigger).backgroundColor).toBe('red');
    expect(styleOf(trigger).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    renderWithTheme(<Types css={{ padding: '$4', margin: '$2' }} />);

    const trigger = screen.getByRole('combobox');
    expect(styleOf(trigger).padding).toBe('var(--space-4)');
    expect(styleOf(trigger).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    renderWithTheme(
      <Types
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      />,
    );

    const trigger = screen.getByRole('combobox');
    expect(styleOf(trigger).backgroundColor).toBe('blue');
    expect(styleOf(trigger).padding).toBe('30px');
    expect(styleOf(trigger).margin).toBe('var(--space-2)');
  });

  it('should forward its ref to the trigger', () => {
    const ref = createRef<HTMLButtonElement>();
    renderWithTheme(
      <Select ref={ref} aria-label="Type">
        <SelectItem value="http">HTTP</SelectItem>
      </Select>,
    );

    expect(ref.current).toBe(screen.getByRole('combobox'));
  });

  it('should pass HTML attributes to the trigger', () => {
    renderWithTheme(<Types data-testid="trigger" title="Route type" />);

    expect(screen.getByTestId('trigger')).toHaveAttribute('title', 'Route type');
  });

  it('should open on click and choose an option', async () => {
    const onValueChange = jest.fn();
    renderWithTheme(<Types onValueChange={onValueChange} />);

    const listbox = await open();
    expect(within(listbox).getAllByRole('option')).toHaveLength(4);
    await userEvent.click(within(listbox).getByRole('option', { name: 'TCP' }));

    expect(onValueChange).toHaveBeenCalledWith('tcp');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveTextContent('TCP');
  });

  it('should open and choose with the keyboard', async () => {
    const onValueChange = jest.fn();
    renderWithTheme(<Types onValueChange={onValueChange} />);

    screen.getByRole('combobox').focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect(onValueChange).toHaveBeenCalledWith('grpc');
  });

  it('should choose an option by typing its first letters on the closed trigger', async () => {
    const onValueChange = jest.fn();
    renderWithTheme(<Types onValueChange={onValueChange} />);

    screen.getByRole('combobox').focus();
    await userEvent.keyboard('t');

    expect(onValueChange).toHaveBeenCalledWith('tcp');
  });

  it('should show the rich content of the chosen item on the trigger, without its description', () => {
    renderWithTheme(<Types value="grpc" />);

    const trigger = screen.getByRole('combobox');
    expect(within(trigger).getByTestId('badge').closest('.selectValue')).not.toBeNull();
    expect(trigger).not.toHaveTextContent('Over HTTP/2');
  });

  it('should show the descriptions and mark the disabled items in the list', async () => {
    renderWithTheme(<Types value="grpc" />);

    const listbox = await open();
    expect(within(listbox).getByText('Over HTTP/2')).toBeInTheDocument();
    expect(within(listbox).getByRole('option', { name: 'UDP' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(within(listbox).getByRole('option', { name: /gRPC/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('should render groups named by their label, and separators', async () => {
    renderWithTheme(
      <Select aria-label="Entry point">
        <SelectGroup data-testid="group" css={{ p: '$1' }}>
          <SelectLabel className="custom-label">Public</SelectLabel>
          <SelectItem value="web" className="custom-item">
            web
          </SelectItem>
        </SelectGroup>
        <SelectSeparator data-testid="separator" />
        <SelectItem value="metrics">metrics</SelectItem>
      </Select>,
    );

    const listbox = await open();
    const group = within(listbox).getByRole('group', { name: 'Public' });
    expect(styleOf(group).padding).not.toBe('');
    expect(within(group).getByText('Public')).toHaveClass('custom-label');
    expect(within(group).getByRole('option', { name: 'web' })).toHaveClass('custom-item');
    expect(within(listbox).getByTestId('separator')).toBeInTheDocument();
  });

  it('should not take the native onChange, which would never fire', () => {
    // @ts-expect-error use onValueChange instead
    const element = <Types onChange={() => {}} />;

    expect(element).toBeDefined();
  });

  it('should not call onBlur when focus moves into the open list', async () => {
    const onBlur = jest.fn();
    renderWithTheme(<Types onBlur={onBlur} />);

    screen.getByRole('combobox').focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(onBlur).not.toHaveBeenCalled();

    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('combobox')).toHaveFocus();
    expect(onBlur).not.toHaveBeenCalled();

    await userEvent.tab();
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('should apply its direction to the trigger and the list', async () => {
    renderWithTheme(<Types dir="rtl" />);

    expect(screen.getByRole('combobox')).toHaveAttribute('dir', 'rtl');
    const listbox = await open();
    expect(listbox.closest('[dir="rtl"]')).not.toBeNull();
  });

  it('should be disabled', () => {
    renderWithTheme(<Types disabled />);

    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('should take its label, description, invalid and disabled states from Field', () => {
    const { rerender } = renderWithTheme(
      <Field label="Type" description="How requests are routed." invalid>
        <Select>
          <SelectItem value="http">HTTP</SelectItem>
        </Select>
      </Field>,
    );

    const trigger = screen.getByRole('combobox', { name: 'Type' });
    expect(trigger).toHaveAccessibleDescription(/How requests are routed\./);
    expect(trigger).toHaveAttribute('aria-invalid', 'true');

    rerender(
      <FaencyProvider>
        <Field label="Type" disabled>
          <Select>
            <SelectItem value="http">HTTP</SelectItem>
          </Select>
        </Field>
      </FaencyProvider>,
    );
    expect(screen.getByRole('combobox', { name: 'Type' })).toBeDisabled();
  });

  it('should submit its value in a form', () => {
    const { container } = renderWithTheme(
      <form>
        <Types name="type" defaultValue="tcp" required />
      </form>,
    );

    const formData = new FormData(container.querySelector('form') as HTMLFormElement);
    expect(formData.get('type')).toBe('tcp');
  });

  it('should have no accessibility violations, closed and open', async () => {
    const { container } = renderWithTheme(
      <Field label="Type">
        <Types aria-label={undefined} />
      </Field>,
    );
    // Lets the Field clear its announced error, which it does after a timeout.
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(await axe(container)).toHaveNoViolations();

    await open();
    // The open list is portalled to the body, outside the landmarks of a page the test does not have.
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
  });

  it('should mark the list as scrollable only when it overflows', async () => {
    const viewport = () => document.querySelector('[data-radix-select-viewport]');
    const { unmount } = renderWithTheme(<Types />);
    await open();
    expect(viewport()).not.toHaveAttribute('data-scrollable');
    unmount();

    const scrollHeight = jest
      .spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this.hasAttribute('data-radix-select-viewport') ? 500 : 0;
      });
    const clientHeight = jest
      .spyOn(HTMLElement.prototype, 'clientHeight', 'get')
      .mockImplementation(() => 300);
    renderWithTheme(<Types />);
    await open();
    expect(viewport()).toHaveAttribute('data-scrollable');
    scrollHeight.mockRestore();
    clientHeight.mockRestore();
  });

  describe('searchable', () => {
    const Searchable = (props: Partial<SelectProps>) => <Types searchable {...props} />;
    const optionNames = () =>
      within(screen.getByRole('listbox'))
        .queryAllByRole('option')
        .map((option) => option.textContent);
    const search = () => screen.getByRole('textbox', { name: 'Search' });

    it('should focus a search field above the listbox when it opens', async () => {
      renderWithTheme(<Searchable />);

      const listbox = await open();
      expect(search()).toHaveFocus();
      expect(listbox.querySelector('[data-highlighted]')).toBeNull();
      expect(listbox).not.toContainElement(search());
      expect(search()).toHaveAttribute('aria-controls', listbox.id);
      expect(within(listbox).getAllByRole('option')).toHaveLength(4);
    });

    it('should filter the items by their text, ignoring case', async () => {
      renderWithTheme(<Searchable />);

      await open();
      await userEvent.keyboard('BETA');

      expect(optionNames()).toEqual(['gRPC betaOver HTTP/2']);
    });

    it('should match on textValue when given', async () => {
      renderWithTheme(
        <Select aria-label="Type" searchable>
          <SelectItem value="http" textValue="web">
            HTTP
          </SelectItem>
          <SelectItem value="tcp">TCP</SelectItem>
        </Select>,
      );

      await open();
      await userEvent.keyboard('web');

      expect(optionNames()).toEqual(['HTTP']);
    });

    it('should choose the first enabled match with Enter', async () => {
      const onValueChange = jest.fn();
      renderWithTheme(<Searchable onValueChange={onValueChange} />);

      await open();
      await userEvent.keyboard('p{Enter}');

      expect(onValueChange).toHaveBeenCalledWith('http');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(screen.getByRole('combobox')).toHaveTextContent('HTTP');
      expect(screen.getByRole('combobox')).toHaveFocus();
    });

    it('should start the search when typing on the closed trigger', async () => {
      renderWithTheme(<Searchable />);

      screen.getByRole('combobox').focus();
      await userEvent.keyboard('c');

      expect(search()).toHaveValue('c');
      expect(search()).toHaveFocus();
      expect(optionNames()).toEqual(['gRPC betaOver HTTP/2', 'TCP']);
    });

    it('should move between the search and the items with the arrow keys', async () => {
      const onValueChange = jest.fn();
      renderWithTheme(<Searchable onValueChange={onValueChange} />);

      await open();
      await userEvent.keyboard('tc{ArrowDown}');
      expect(screen.getByRole('option', { name: 'TCP' })).toHaveFocus();

      await userEvent.keyboard('{ArrowUp}');
      expect(search()).toHaveFocus();

      await userEvent.keyboard('{ArrowDown}{Enter}');
      expect(onValueChange).toHaveBeenCalledWith('tcp');
    });

    it('should send the keys typed on an item to the search', async () => {
      renderWithTheme(<Searchable />);

      await open();
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('option', { name: 'HTTP' })).toHaveFocus();

      await userEvent.keyboard('tc');
      expect(search()).toHaveFocus();
      expect(search()).toHaveValue('tc');

      await userEvent.keyboard('{ArrowDown}{Backspace}');
      expect(search()).toHaveValue('t');
    });

    it('should report the search, and clear it when the list closes', async () => {
      const onSearchChange = jest.fn();
      renderWithTheme(<Searchable onSearchChange={onSearchChange} searchDelay={0} />);

      await open();
      await userEvent.keyboard('ud');
      expect(onSearchChange.mock.calls).toEqual([['u'], ['ud']]);

      await userEvent.keyboard('{Escape}');
      expect(onSearchChange).toHaveBeenLastCalledWith('');

      await open();
      expect(search()).toHaveValue('');
      expect(within(screen.getByRole('listbox')).getAllByRole('option')).toHaveLength(4);
    });

    it('should clear the search with its button', async () => {
      const onSearchChange = jest.fn();
      renderWithTheme(
        <Searchable onSearchChange={onSearchChange} searchDelay={0} clearSearchLabel="Reset" />,
      );

      await open();
      expect(screen.queryByRole('button', { name: 'Reset' })).not.toBeInTheDocument();

      await userEvent.keyboard('tc');
      expect(optionNames()).toEqual(['TCP']);
      await userEvent.click(screen.getByRole('button', { name: 'Reset' }));

      expect(search()).toHaveValue('');
      expect(search()).toHaveFocus();
      expect(onSearchChange).toHaveBeenLastCalledWith('');
      expect(within(screen.getByRole('listbox')).getAllByRole('option')).toHaveLength(4);
      expect(screen.queryByRole('button', { name: 'Reset' })).not.toBeInTheDocument();
    });

    it('should reach and use the clear button with the keyboard', async () => {
      renderWithTheme(<Searchable />);
      const clear = () => screen.getByRole('button', { name: 'Clear search' });

      const tab = (target: Element, shiftKey = false) =>
        fireEvent.keyDown(target, { key: 'Tab', shiftKey });

      await open();
      await userEvent.keyboard('tc');
      tab(search());
      expect(clear()).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      expect(search()).toHaveValue('');
      expect(search()).toHaveFocus();

      await userEvent.keyboard('tc');
      tab(search());
      await userEvent.keyboard(' ');
      expect(search()).toHaveValue('');
      expect(search()).toHaveFocus();

      await userEvent.keyboard('tc');
      tab(search());
      tab(clear(), true);
      expect(search()).toHaveFocus();
      expect(search()).toHaveValue('tc');
    });

    it('should wait for a pause in typing before reporting the search', async () => {
      const onSearchChange = jest.fn();
      renderWithTheme(
        <Searchable onSearchChange={onSearchChange} searchDelay={50} filter={false} />,
      );

      const listbox = await open();
      await userEvent.keyboard('ud');
      expect(search()).toHaveValue('ud');
      expect(onSearchChange).not.toHaveBeenCalled();
      expect(listbox).toHaveAttribute('aria-busy', 'true');

      await userEvent.keyboard('{Enter}');
      expect(screen.getByRole('listbox')).toBeInTheDocument();

      await waitFor(() => expect(onSearchChange).toHaveBeenCalledWith('ud'));
      expect(onSearchChange).toHaveBeenCalledTimes(1);
      expect(listbox).not.toHaveAttribute('aria-busy');

      await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
      expect(onSearchChange).toHaveBeenLastCalledWith('');
    });

    it('should filter at once, without waiting for the search to be reported', async () => {
      const onValueChange = jest.fn();
      renderWithTheme(
        <Searchable onSearchChange={jest.fn()} searchDelay={1000} onValueChange={onValueChange} />,
      );

      await open();
      await userEvent.keyboard('tc');
      expect(optionNames()).toEqual(['TCP']);
      await userEvent.keyboard('{Enter}');

      expect(onValueChange).toHaveBeenCalledWith('tcp');
    });

    it('should tell when nothing matches', async () => {
      const { unmount } = renderWithTheme(<Searchable />);
      await open();
      await userEvent.keyboard('zzz');
      expect(screen.getByRole('status')).toHaveTextContent('No results');
      expect(optionNames()).toEqual([]);
      unmount();

      renderWithTheme(<Searchable emptyText="No type found" />);
      await open();
      await userEvent.keyboard('zzz');
      expect(screen.getByRole('status')).toHaveTextContent('No type found');
    });

    it('should show the loading text instead of the items', async () => {
      renderWithTheme(<Searchable loading loadingText="Fetching types" />);

      const listbox = await open();

      expect(screen.getByRole('status')).toHaveTextContent('Fetching types');
      expect(listbox).toHaveAttribute('aria-busy', 'true');
      expect(optionNames()).toEqual([]);
    });

    it('should show every item with filter={false}, and accept a custom filter', async () => {
      const { unmount } = renderWithTheme(<Searchable filter={false} />);
      await open();
      await userEvent.keyboard('zzz');
      expect(within(screen.getByRole('listbox')).getAllByRole('option')).toHaveLength(4);
      unmount();

      renderWithTheme(<Searchable filter={(text, query) => text.startsWith(query)} />);
      await open();
      await userEvent.keyboard('T');
      expect(optionNames()).toEqual(['TCP']);
    });

    it('should hide the groups without a match and the separators while searching', async () => {
      renderWithTheme(
        <Select aria-label="Entry point" searchable>
          <SelectGroup>
            <SelectLabel>Public</SelectLabel>
            <SelectItem value="web">web</SelectItem>
          </SelectGroup>
          <SelectSeparator data-testid="separator" />
          <SelectGroup>
            <SelectLabel>Internal</SelectLabel>
            <SelectItem value="metrics">metrics</SelectItem>
          </SelectGroup>
        </Select>,
      );

      const listbox = await open();
      expect(within(listbox).getAllByRole('group')).toHaveLength(2);
      expect(within(listbox).getByTestId('separator')).toBeInTheDocument();

      await userEvent.keyboard('met');
      expect(within(listbox).getAllByRole('group')).toHaveLength(1);
      expect(within(listbox).getByRole('group', { name: 'Internal' })).toBeInTheDocument();
      expect(within(listbox).queryByTestId('separator')).not.toBeInTheDocument();
    });

    it('should keep showing and submitting a selected item that the search hides', async () => {
      const { container } = renderWithTheme(
        <form>
          <Searchable name="type" defaultValue="tcp" />
        </form>,
      );

      await open();
      await userEvent.keyboard('http');

      expect(optionNames()).toEqual(['HTTP']);
      expect(container.querySelector('button')).toHaveTextContent('TCP');
      const formData = new FormData(container.querySelector('form') as HTMLFormElement);
      expect(formData.get('type')).toBe('tcp');
    });

    it('should keep its label from Field, without labelling the search field', () => {
      renderWithTheme(
        <Field label="Type">
          <Searchable aria-label={undefined} />
        </Field>,
      );

      expect(screen.getByRole('combobox', { name: 'Type' })).toBeInTheDocument();
    });

    it('should name the search field with searchPlaceholder', async () => {
      renderWithTheme(<Searchable searchPlaceholder="Find a type" />);

      await open();

      expect(screen.getByRole('textbox', { name: 'Find a type' })).toHaveAttribute(
        'placeholder',
        'Find a type',
      );
    });

    it('should have no accessibility violations while searching', async () => {
      renderWithTheme(
        <Field label="Type">
          <Searchable aria-label={undefined} />
        </Field>,
      );
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)));

      await open();
      await userEvent.keyboard('t');
      expect(
        await axe(document.body, { rules: { region: { enabled: false } } }),
      ).toHaveNoViolations();
    });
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
          <Types value="http" />
        </FaencyProvider>,
      );
      expect(screen.getByRole('combobox')).toHaveTextContent('HTTP');
      unmount();
    });
  });
});
