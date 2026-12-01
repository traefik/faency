import { act, render, screen, within } from '@testing-library/react';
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
