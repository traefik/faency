import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';

import { VisuallyHidden } from './VisuallyHidden';

describe('VisuallyHidden', () => {
  const renderWithTheme = (ui: React.ReactElement) => render(<FaencyProvider>{ui}</FaencyProvider>);

  it('should render its content as a span', () => {
    renderWithTheme(<VisuallyHidden>Hidden text</VisuallyHidden>);
    const element = screen.getByText('Hidden text');

    expect(element.tagName).toBe('SPAN');
  });

  it('should hide its content visually', () => {
    renderWithTheme(<VisuallyHidden>Hidden text</VisuallyHidden>);
    const element = screen.getByText('Hidden text');

    expect(styleOf(element).position).toBe('absolute');
    expect(styleOf(element).width).toBe('1px');
    expect(styleOf(element).height).toBe('1px');
    expect(styleOf(element).overflow).toBe('hidden');
  });

  it('should keep its content in the accessible name', () => {
    renderWithTheme(
      <button>
        <svg aria-hidden />
        <VisuallyHidden>Settings</VisuallyHidden>
      </button>,
    );

    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument();
  });

  it('should render the as element hidden', () => {
    renderWithTheme(
      <table>
        <VisuallyHidden as="caption">Hidden caption</VisuallyHidden>
        <tbody>
          <tr>
            <td>Cell</td>
          </tr>
        </tbody>
      </table>,
    );
    const caption = screen.getByText('Hidden caption');

    expect(caption.tagName).toBe('CAPTION');
    expect(styleOf(caption).position).toBe('absolute');
  });

  it('should apply CSS prop styles', () => {
    renderWithTheme(<VisuallyHidden css={{ color: '$hiContrast' }}>Hidden</VisuallyHidden>);
    const element = screen.getByText('Hidden');

    expect(styleOf(element).color).not.toBe('');
    expect(styleOf(element).position).toBe('absolute');
  });

  it('should render with custom className', () => {
    renderWithTheme(<VisuallyHidden className="custom-class">Hidden</VisuallyHidden>);

    expect(screen.getByText('Hidden')).toHaveClass('custom-class');
  });

  it('should merge the style prop', () => {
    renderWithTheme(<VisuallyHidden style={{ color: 'red' }}>Hidden</VisuallyHidden>);
    const element = screen.getByText('Hidden');

    expect(styleOf(element).color).toBe('red');
    expect(styleOf(element).position).toBe('absolute');
  });

  it('should forward ref correctly', () => {
    const ref = React.createRef<HTMLSpanElement>();
    renderWithTheme(<VisuallyHidden ref={ref}>Hidden</VisuallyHidden>);

    expect(ref.current).toBe(screen.getByText('Hidden'));
  });

  it('should pass through HTML attributes', () => {
    renderWithTheme(
      <VisuallyHidden data-testid="hidden" id="hidden-id">
        Hidden
      </VisuallyHidden>,
    );

    expect(screen.getByTestId('hidden')).toHaveAttribute('id', 'hidden-id');
  });

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(
      <button>
        <svg aria-hidden />
        <VisuallyHidden>Settings</VisuallyHidden>
      </button>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });

  it('should work with light and dark themes', () => {
    (['light', 'dark'] as const).forEach((theme) => {
      const { unmount } = render(
        <FaencyProvider forcedTheme={theme}>
          <VisuallyHidden>Hidden</VisuallyHidden>
        </FaencyProvider>,
      );

      expect(screen.getByText('Hidden')).toBeInTheDocument();
      unmount();
    });
  });
});
