import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { Field } from '@/components/Field';

import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  const renderWithTheme = (ui: React.ReactElement) => render(<FaencyProvider>{ui}</FaencyProvider>);

  it('should render as a checkbox button', () => {
    renderWithTheme(<Checkbox aria-label="Accept" />);
    const checkbox = screen.getByRole('checkbox', { name: 'Accept' });

    expect(checkbox.tagName).toBe('BUTTON');
    expect(checkbox).toHaveAttribute('data-state', 'unchecked');
  });

  it('should toggle when clicked', () => {
    const onCheckedChange = jest.fn();
    renderWithTheme(<Checkbox aria-label="Accept" onCheckedChange={onCheckedChange} />);
    const checkbox = screen.getByRole('checkbox');

    fireEvent.click(checkbox);

    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(checkbox).toHaveAttribute('data-state', 'checked');
  });

  it('should render the indicator when checked', () => {
    renderWithTheme(<Checkbox aria-label="Accept" defaultChecked />);

    expect(screen.getByRole('checkbox').querySelector('svg')).toBeInTheDocument();
  });

  it('should render the indeterminate state with a dash and aria-checked mixed', () => {
    renderWithTheme(<Checkbox aria-label="Select all" checked="indeterminate" />);
    const checkbox = screen.getByRole('checkbox');

    expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
    expect(checkbox).toHaveAttribute('data-state', 'indeterminate');
    expect(checkbox.querySelector('span')).toHaveAttribute('data-state', 'indeterminate');
    expect(checkbox.querySelectorAll('svg')).toHaveLength(2);
  });

  it('should render with custom className', () => {
    renderWithTheme(<Checkbox aria-label="Accept" className="custom-class" />);

    expect(screen.getByRole('checkbox')).toHaveClass('custom-class');
  });

  it('should apply size variants', () => {
    (['medium', 'large'] as const).forEach((size) => {
      const { unmount } = renderWithTheme(<Checkbox aria-label="Accept" size={size} />);

      expect(screen.getByRole('checkbox')).toBeInTheDocument();
      unmount();
    });
  });

  it('should apply custom styles via style prop', () => {
    renderWithTheme(<Checkbox aria-label="Accept" style={{ margin: '10px' }} />);

    expect(styleOf(screen.getByRole('checkbox')).margin).toBe('10px');
  });

  it('should apply CSS prop styles', () => {
    renderWithTheme(<Checkbox aria-label="Accept" css={{ m: '$2' }} />);

    expect(styleOf(screen.getByRole('checkbox')).margin).toBe('var(--space-2)');
  });

  it('should merge style and css props correctly', () => {
    renderWithTheme(
      <Checkbox
        aria-label="Accept"
        css={{ margin: '$2', padding: '$1' }}
        style={{ margin: '30px' }}
      />,
    );
    const checkbox = screen.getByRole('checkbox');

    expect(styleOf(checkbox).margin).toBe('30px');
    expect(styleOf(checkbox).padding).toBe('var(--space-1)');
  });

  it('should forward ref correctly', () => {
    const ref = React.createRef<HTMLButtonElement>();
    renderWithTheme(<Checkbox aria-label="Accept" ref={ref} />);

    expect(ref.current).toBe(screen.getByRole('checkbox'));
  });

  it('should pass through HTML attributes', () => {
    renderWithTheme(<Checkbox aria-label="Accept" data-testid="checkbox" id="accept" />);
    const checkbox = screen.getByTestId('checkbox');

    expect(checkbox).toHaveAttribute('id', 'accept');
  });

  it('should handle disabled state', () => {
    renderWithTheme(<Checkbox aria-label="Accept" disabled />);

    expect(screen.getByRole('checkbox')).toBeDisabled();
  });

  it('should set aria-invalid', () => {
    renderWithTheme(<Checkbox aria-label="Accept" aria-invalid />);

    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('should take its label, description, error and disabled state from Field', () => {
    renderWithTheme(
      <Field
        label="Accept the terms"
        description="Required"
        error="You must accept"
        labelPosition="end"
        disabled
      >
        <Checkbox />
      </Field>,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Accept the terms' });

    expect(checkbox).toBeDisabled();
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox).toHaveAccessibleDescription(expect.stringContaining('Required'));
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(<Checkbox aria-label="Accept" />);

    expect(await axe(container)).toHaveNoViolations();
  });

  it('should have no accessibility violations inside Field', async () => {
    const { container } = renderWithTheme(
      <Field label="Accept the terms" labelPosition="end">
        <Checkbox />
      </Field>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });

  it('should work with light and dark themes', () => {
    (['light', 'dark'] as const).forEach((theme) => {
      const { unmount } = render(
        <FaencyProvider forcedTheme={theme}>
          <Checkbox aria-label="Accept" defaultChecked />
        </FaencyProvider>,
      );

      expect(screen.getByRole('checkbox')).toBeInTheDocument();
      unmount();
    });
  });

  it('should work with different primary colors', () => {
    (['blue', 'neon', 'orange', 'red', 'green', 'deepBlue', 'grayBlue'] as const).forEach(
      (primaryColor) => {
        const { unmount } = render(
          <FaencyProvider primaryColor={primaryColor}>
            <Checkbox aria-label="Accept" defaultChecked />
          </FaencyProvider>,
        );

        expect(screen.getByRole('checkbox')).toBeInTheDocument();
        unmount();
      },
    );
  });
});
