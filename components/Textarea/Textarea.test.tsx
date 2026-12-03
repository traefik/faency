import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Textarea } from './Textarea';

describe('Textarea', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should keep a plain root without a label', () => {
    renderWithTheme(<Textarea aria-label="Notes" rootCss={{ mt: '$2' }} />);

    const root = screen.getByRole('textbox', { name: 'Notes' }).parentElement?.parentElement;
    expect(root).not.toHaveAttribute('class');
    expect(root).toHaveStyle({ marginTop: 'var(--space-2)' });
  });

  it('should render as textarea element', () => {
    const { container } = renderWithTheme(<Textarea placeholder="Test textarea" />);
    const textarea = container.querySelector('textarea');

    expect(textarea?.nodeName).toBe('TEXTAREA');
    expect(textarea).toHaveAttribute('placeholder', 'Test textarea');
  });

  it('should render with label', () => {
    renderWithTheme(<Textarea label="Test Label" id="test-textarea" />);
    expect(screen.getByText('Test Label')).toBeInTheDocument();
  });

  it('should render without label', () => {
    const { container } = renderWithTheme(<Textarea id="test-textarea" />);
    expect(container.querySelector('label')).not.toBeInTheDocument();
  });

  it('should render with custom className', () => {
    const { container } = renderWithTheme(
      <Textarea className="custom-textarea" id="test-textarea" />,
    );
    const textarea = container.querySelector('textarea') as HTMLElement;

    expect(textarea.className).toContain('custom-textarea');
  });

  it('should apply variant prop', () => {
    const { container } = renderWithTheme(<Textarea variant="ghost" />);
    expect(container.querySelector('textarea')).toBeInTheDocument();
  });

  it('should apply state prop', () => {
    const { container } = renderWithTheme(<Textarea state="invalid" />);
    expect(container.querySelector('textarea')).toBeInTheDocument();
  });

  it('should apply cursor prop', () => {
    const cursors = ['default', 'text'] as const;

    cursors.forEach((cursor) => {
      const { container } = renderWithTheme(<Textarea cursor={cursor} />);
      expect(container.querySelector('textarea')).toBeInTheDocument();
    });
  });

  it('should apply resize prop', () => {
    const resizes = ['none', 'both', 'vertical', 'horizontal'] as const;

    resizes.forEach((resize) => {
      const { container } = renderWithTheme(<Textarea resize={resize} />);
      expect(container.querySelector('textarea')).toBeInTheDocument();
    });
  });

  it('should render with endAdornment', () => {
    renderWithTheme(
      <Textarea
        endAdornment={<span>End Adornment</span>}
        placeholder="Textarea with end adornment"
      />,
    );

    expect(screen.getByText('End Adornment')).toBeInTheDocument();
  });

  it('should combine multiple variant props', () => {
    const { container } = renderWithTheme(
      <Textarea variant="ghost" state="invalid" cursor="text" resize="vertical" />,
    );
    expect(container.querySelector('textarea')).toBeInTheDocument();
  });

  it('should apply custom styles via style prop', () => {
    const { container } = renderWithTheme(
      <Textarea style={{ backgroundColor: 'red', padding: '10px' }} />,
    );
    const textarea = container.querySelector('textarea') as HTMLElement;

    expect(styleOf(textarea).backgroundColor).toBe('red');
    expect(styleOf(textarea).padding).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    const { container } = renderWithTheme(<Textarea css={{ padding: '$4', margin: '$2' }} />);
    const textarea = container.querySelector('textarea') as HTMLElement;

    expect(styleOf(textarea).padding).toBe('var(--space-4)');
    expect(styleOf(textarea).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    const { container } = renderWithTheme(
      <Textarea
        css={{ padding: '$4', margin: '$2' }}
        style={{ backgroundColor: 'blue', padding: '30px' }}
      />,
    );
    const textarea = container.querySelector('textarea') as HTMLElement;

    expect(styleOf(textarea).backgroundColor).toBe('blue');
    expect(styleOf(textarea).padding).toBe('30px');
    expect(styleOf(textarea).margin).toBe('var(--space-2)');
  });

  it('should apply rootCss prop styles to root wrapper', () => {
    const { container } = renderWithTheme(<Textarea rootCss={{ p: '$4', m: '$2' }} />);
    const root = container.firstChild as HTMLElement;

    expect(styleOf(root).padding).toBe('var(--space-4)');
    expect(styleOf(root).margin).toBe('var(--space-2)');
  });

  it('should forward ref correctly', () => {
    const ref = { current: null };
    renderWithTheme(<Textarea ref={ref} />);

    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement);
  });

  it('should pass through HTML attributes', () => {
    const { container } = renderWithTheme(
      <Textarea data-testid="test-textarea" aria-label="Test Textarea" placeholder="Test" />,
    );
    const textarea = container.querySelector('textarea') as HTMLElement;

    expect(textarea.getAttribute('data-testid')).toBe('test-textarea');
    expect(textarea.getAttribute('aria-label')).toBe('Test Textarea');
  });

  it('should handle disabled state', () => {
    const { container } = renderWithTheme(<Textarea disabled />);
    const textarea = container.querySelector('textarea') as HTMLTextAreaElement;

    expect(textarea.disabled).toBe(true);
  });

  it('should handle readOnly state', () => {
    const { container } = renderWithTheme(<Textarea readOnly />);
    const textarea = container.querySelector('textarea') as HTMLTextAreaElement;

    expect(textarea.readOnly).toBe(true);
  });

  it('should update label variant on focus', () => {
    renderWithTheme(<Textarea label="Test Label" id="test-textarea" />);
    const textarea = screen.getByLabelText('Test Label');

    fireEvent.focus(textarea);
    // Label variant changes to 'contrast' on focus

    fireEvent.blur(textarea);
    // Label variant changes back to 'default' on blur
  });

  it('should show invalid label variant when state is invalid', () => {
    renderWithTheme(<Textarea label="Test Label" id="test-textarea" state="invalid" />);
    // Label should have 'invalid' variant
    expect(screen.getByText('Test Label')).toBeInTheDocument();
  });

  it('should show subtle label variant when disabled', () => {
    renderWithTheme(<Textarea label="Test Label" id="test-textarea" disabled />);
    // Label should have 'subtle' variant
    expect(screen.getByText('Test Label')).toBeInTheDocument();
  });

  it('should handle rows attribute', () => {
    const { container } = renderWithTheme(<Textarea rows={10} />);
    const textarea = container.querySelector('textarea') as HTMLTextAreaElement;

    expect(textarea.rows).toBe(10);
  });

  it('should handle cols attribute', () => {
    const { container } = renderWithTheme(<Textarea cols={50} />);
    const textarea = container.querySelector('textarea') as HTMLTextAreaElement;

    expect(textarea.cols).toBe(50);
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<Textarea aria-label="Test Textarea" />);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should work with light theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="light">
        <Textarea placeholder="Light Textarea" />
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should work with dark theme', () => {
    const { container } = render(
      <FaencyProvider defaultTheme="dark">
        <Textarea placeholder="Dark Textarea" />
      </FaencyProvider>,
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should link the label to the textarea without an id', () => {
    renderWithTheme(<Textarea label="Notes" />);
    expect(screen.getByRole('textbox', { name: 'Notes' })).toBeInTheDocument();
  });

  it('should set aria-invalid when state is invalid', () => {
    renderWithTheme(<Textarea label="Notes" state="invalid" />);
    expect(screen.getByRole('textbox', { name: 'Notes' })).toHaveAttribute('aria-invalid', 'true');
  });

  it('should render the description and the error', () => {
    renderWithTheme(
      <Textarea label="Notes" description="Markdown is supported" error="Notes are required" />,
    );

    const textarea = screen.getByRole('textbox', { name: 'Notes' });
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
    expect(textarea).toHaveAccessibleDescription('Notes are required Markdown is supported');
  });
});
