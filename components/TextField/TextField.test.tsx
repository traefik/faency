import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { TextField } from './TextField';

describe('TextField', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should render with label as string', () => {
    renderWithTheme(<TextField label="Test Label" id="test-input" />);
    expect(screen.getByText('Test Label')).toBeInTheDocument();
  });

  it('should render with label as function', () => {
    const CustomLabel = ({ variant }: { variant: string }) => <span>Custom {variant}</span>;
    renderWithTheme(<TextField label={CustomLabel} id="test-input" />);
    expect(screen.getByText(/Custom/)).toBeInTheDocument();
  });

  it('should render without label', () => {
    const { container } = renderWithTheme(<TextField id="test-input" />);
    expect(container.querySelector('label')).not.toBeInTheDocument();
  });

  it('should apply size prop', () => {
    const sizes = ['small', 'medium', 'large'] as const;

    sizes.forEach((size) => {
      const { container } = renderWithTheme(
        <TextField label="Test" id={`test-${size}`} size={size} />,
      );
      expect(container).toBeInTheDocument();
    });
  });

  it('should apply state prop', () => {
    const { rerender } = renderWithTheme(
      <TextField label="Test" id="test-input" state="invalid" />,
    );
    expect(screen.getByLabelText('Test')).toHaveAttribute('aria-invalid', 'true');

    rerender(
      <FaencyProvider>
        <TextField label="Test" id="test-input" />
      </FaencyProvider>,
    );
    expect(screen.getByLabelText('Test')).not.toHaveAttribute('aria-invalid');
  });

  it('should render clearable icon when clearable prop is true and not disabled', () => {
    renderWithTheme(<TextField label="Test" id="test-input" clearable />);
    expect(screen.getByLabelText('Clear')).toBeInTheDocument();
  });

  it('should not render clearable icon when disabled', () => {
    renderWithTheme(<TextField label="Test" id="test-input" clearable disabled />);
    expect(screen.queryByLabelText('Clear')).not.toBeInTheDocument();
  });

  it('should not render clearable icon when readOnly', () => {
    renderWithTheme(<TextField label="Test" id="test-input" clearable readOnly />);
    expect(screen.queryByLabelText('Clear')).not.toBeInTheDocument();
  });

  it('should clear input value when clear icon is clicked', () => {
    renderWithTheme(<TextField label="Test" id="test-input" clearable defaultValue="test value" />);

    const input = screen.getByLabelText('Test') as HTMLInputElement;
    expect(input.value).toBe('test value');

    const clearButton = screen.getByLabelText('Clear');
    fireEvent.click(clearButton);

    expect(input.value).toBe('');
  });

  it('should render password type with visibility toggle', () => {
    renderWithTheme(<TextField label="Password" id="password-input" type="password" />);
    expect(screen.getByLabelText('Show password')).toBeInTheDocument();
  });

  it('should toggle password visibility when icon is clicked', () => {
    renderWithTheme(<TextField label="Password" id="password-input" type="password" />);

    const input = screen.getByLabelText('Password') as HTMLInputElement;
    expect(input.type).toBe('password');

    const toggleButton = screen.getByLabelText('Show password');
    fireEvent.click(toggleButton);

    expect(input.type).toBe('text');
    expect(screen.getByLabelText('Hide password')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Hide password'));
    expect(input.type).toBe('password');
  });

  it('should hide the value when type changes to password after mount', () => {
    const { rerender } = renderWithTheme(<TextField label="Secret" type="text" />);
    const input = screen.getByLabelText('Secret') as HTMLInputElement;
    expect(input.type).toBe('text');

    rerender(
      <FaencyProvider>
        <TextField label="Secret" type="password" />
      </FaencyProvider>,
    );

    expect(input.type).toBe('password');
    expect(screen.getByRole('button', { name: 'Show password' })).toBeInTheDocument();
  });

  it('should hide the value again when type leaves password and comes back', () => {
    const { rerender } = renderWithTheme(<TextField label="Secret" type="password" />);
    const input = screen.getByLabelText('Secret') as HTMLInputElement;
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input.type).toBe('text');

    ['text', 'password'].forEach((type) => {
      rerender(
        <FaencyProvider>
          <TextField label="Secret" type={type} />
        </FaencyProvider>,
      );
    });

    expect(input.type).toBe('password');
  });

  it('should show a hidden invalid icon when state is invalid', () => {
    const { container } = renderWithTheme(
      <TextField label="Test" id="test-input" state="invalid" />,
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(container.querySelector('svg[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('should update label variant on focus', () => {
    renderWithTheme(<TextField label="Test" id="test-input" />);
    const input = screen.getByLabelText('Test');

    fireEvent.focus(input);
    // Label variant changes to 'contrast' on focus

    fireEvent.blur(input);
    // Label variant changes back to 'default' on blur
  });

  it('should handle disabled state', () => {
    renderWithTheme(<TextField label="Test" id="test-input" disabled />);
    const input = screen.getByLabelText('Test') as HTMLInputElement;

    expect(input.disabled).toBe(true);
  });

  it('should handle readOnly state', () => {
    renderWithTheme(<TextField label="Test" id="test-input" readOnly />);
    const input = screen.getByLabelText('Test') as HTMLInputElement;

    expect(input.readOnly).toBe(true);
  });

  it('should forward ref correctly', () => {
    const ref = { current: null };
    renderWithTheme(<TextField label="Test" id="test-input" ref={ref} />);

    expect(ref.current).not.toBeNull();
    expect(ref.current).toHaveProperty('clear');
  });

  it('should apply CSS prop styles to wrapper', () => {
    const { container } = renderWithTheme(
      <TextField label="Test" id="test-input" css={{ padding: '$4', margin: '$2' }} />,
    );

    const wrapper = container.firstChild as HTMLElement;
    expect(styleOf(wrapper).padding).toBe('var(--space-4)');
    expect(styleOf(wrapper).margin).toBe('var(--space-2)');
  });

  it('should pass through HTML attributes', () => {
    renderWithTheme(
      <TextField
        label="Test"
        id="test-input"
        data-testid="test-textfield"
        placeholder="Enter text"
      />,
    );
    const input = screen.getByLabelText('Test');

    expect(input.getAttribute('data-testid')).toBe('test-textfield');
    expect(input.getAttribute('placeholder')).toBe('Enter text');
  });

  it('should combine clearable with password type', () => {
    renderWithTheme(<TextField label="Password" id="password-input" type="password" clearable />);

    expect(screen.getByLabelText('Show password')).toBeInTheDocument();
    expect(screen.getByLabelText('Clear')).toBeInTheDocument();
  });

  it('should combine clearable with invalid state', () => {
    renderWithTheme(<TextField label="Test" id="test-input" state="invalid" clearable />);

    expect(screen.getByLabelText('Test')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<TextField label="Test" id="test-input" />);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="light">
        <TextField label="Light TextField" id="light-input" />
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="dark">
        <TextField label="Dark TextField" id="dark-input" />
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should link the label to the input without an id', () => {
    renderWithTheme(<TextField label="Name" />);
    expect(screen.getByRole('textbox', { name: 'Name' })).toBeInTheDocument();
  });

  it('should render the description and the error', () => {
    renderWithTheme(
      <TextField label="Name" description="Lowercase letters only" error="Name is required" />,
    );

    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Name is required Lowercase letters only');
  });

  it('should render the clear and password controls as buttons', () => {
    renderWithTheme(<TextField label="Password" type="password" clearable />);

    expect(screen.getByRole('button', { name: 'Show password' })).toHaveAttribute('type', 'button');
    expect(screen.getByRole('button', { name: 'Clear' })).toHaveAttribute('type', 'button');
  });

  it('should focus the input after a clear', () => {
    renderWithTheme(<TextField label="Name" clearable defaultValue="traefik" />);

    const input = screen.getByRole('textbox', { name: 'Name' }) as HTMLInputElement;
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));

    expect(input.value).toBe('');
    expect(input).toHaveFocus();
  });
});
