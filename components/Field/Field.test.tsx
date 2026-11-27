import { act, render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { FaencyProvider } from '@/styles/themeContext';

import { Input } from '@/components/Input';
import { Textarea } from '@/components/Textarea';

import { Field } from './Field';

describe('Field', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(<FaencyProvider>{ui}</FaencyProvider>);
  };

  it('should link the label to the control without an id', () => {
    renderWithTheme(
      <Field label="Name">
        <Input />
      </Field>,
    );

    expect(screen.getByRole('textbox', { name: 'Name' })).toBeInTheDocument();
  });

  it('should mark the control as invalid and describe it', () => {
    renderWithTheme(
      <Field label="Name" description="Lowercase letters only" error="Name is required">
        <Input />
      </Field>,
    );

    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Name is required Lowercase letters only');
  });

  it('should support Textarea as a control', () => {
    renderWithTheme(
      <Field label="Notes" description="Markdown is supported">
        <Textarea />
      </Field>,
    );

    expect(screen.getByRole('textbox', { name: 'Notes' })).toHaveAccessibleDescription(
      'Markdown is supported',
    );
  });

  describe('with announceError', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    const renderField = (error?: string) => (
      <Field label="Name" announceError error={error}>
        <Input />
      </Field>
    );

    it('should announce the error in a polite live region after a pause', () => {
      const { container, rerender } = renderWithTheme(renderField());
      const region = container.querySelector('[aria-live="polite"]');
      expect(region).toBeEmptyDOMElement();

      rerender(<FaencyProvider>{renderField('Name is already taken')}</FaencyProvider>);
      expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAccessibleDescription(
        'Name is already taken',
      );
      expect(region).toBeEmptyDOMElement();

      act(() => {
        jest.advanceTimersByTime(1000);
      });
      expect(container.querySelector('[aria-live="polite"]')).toBe(region);
      expect(region).toHaveTextContent(/^Name: Name is already taken$/);

      rerender(<FaencyProvider>{renderField()}</FaencyProvider>);

      act(() => {
        jest.advanceTimersByTime(0);
      });
      expect(region).toBeEmptyDOMElement();
    });

    it('should announce only the last error when it changes during the pause', () => {
      const { container, rerender } = renderWithTheme(renderField('Too short'));
      const region = container.querySelector('[aria-live="polite"]');

      act(() => {
        jest.advanceTimersByTime(600);
      });
      rerender(<FaencyProvider>{renderField('Only lowercase letters')}</FaencyProvider>);
      act(() => {
        jest.advanceTimersByTime(600);
      });
      expect(region).toBeEmptyDOMElement();

      act(() => {
        jest.advanceTimersByTime(400);
      });
      expect(region).toHaveTextContent(/^Name: Only lowercase letters$/);
    });
  });

  it('should not render a live region by default', () => {
    const { container } = renderWithTheme(
      <Field label="Name" error="Name is required">
        <Input />
      </Field>,
    );

    expect(container.querySelector('[aria-live]')).not.toBeInTheDocument();
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(
      <Field label="Name" description="Lowercase letters only" error="Name is required">
        <Input />
      </Field>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });

  it('should put the label and the hint before the control with labelPosition start', () => {
    renderWithTheme(
      <Field label="Name" hint="Names the route." labelPosition="start">
        <Input />
      </Field>,
    );

    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toHaveAccessibleDescription('Names the route.');
    expect(screen.getByText('Names the route.').compareDocumentPosition(input)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('should name and describe the group with group', () => {
    renderWithTheme(
      <Field label="Endpoint" error="Use a host or a path." group>
        <Input aria-label="Host" />
        <Input aria-label="Path" />
      </Field>,
    );

    expect(screen.getByRole('group', { name: 'Endpoint' })).toHaveAccessibleDescription(
      'Use a host or a path.',
    );
    expect(screen.getByRole('textbox', { name: 'Host' })).not.toHaveAttribute('aria-invalid');
  });
});
