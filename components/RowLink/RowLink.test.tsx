import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';

import { FaencyProvider } from '@/styles/themeContext';

import { RowLink } from './RowLink';
import { rowLink } from './RowLink.css';

const renderWithTheme = (ui: React.ReactElement) => render(<FaencyProvider>{ui}</FaencyProvider>);

const RouterLink = React.forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement>
>((props, ref) => <a ref={ref} data-router-link="" {...props} />);
RouterLink.displayName = 'RouterLink';

describe('RowLink', () => {
  it('renders a link that covers the row by default', () => {
    renderWithTheme(<RowLink href="/apps/1">App 1</RowLink>);

    const link = screen.getByRole('link', { name: 'App 1' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/apps/1');
    expect(link).toHaveAttribute('data-row-link', '');
    expect(link).toHaveClass(rowLink);
  });

  it('marks the link as opened by a row click without overlay', () => {
    renderWithTheme(
      <RowLink href="/apps/1" overlay={false}>
        App 1
      </RowLink>,
    );

    expect(screen.getByRole('link', { name: 'App 1' })).toHaveAttribute('data-row-link', 'click');
  });

  it('merges a custom className', () => {
    renderWithTheme(
      <RowLink href="/apps/1" className="custom">
        App 1
      </RowLink>,
    );

    const link = screen.getByRole('link', { name: 'App 1' });
    expect(link).toHaveClass(rowLink);
    expect(link).toHaveClass('custom');
  });

  it('renders its child with asChild', () => {
    renderWithTheme(
      <RowLink asChild overlay={false}>
        <RouterLink href="/apps/1">App 1</RouterLink>
      </RowLink>,
    );

    const link = screen.getByRole('link', { name: 'App 1' });
    expect(link).toHaveAttribute('data-router-link', '');
    expect(link).toHaveAttribute('data-row-link', 'click');
    expect(link).toHaveClass(rowLink);
  });

  it('forwards its ref, also with asChild', () => {
    const ref = React.createRef<HTMLAnchorElement>();
    const childRef = React.createRef<HTMLAnchorElement>();
    const { unmount } = renderWithTheme(
      <RowLink ref={ref} href="/apps/1">
        App 1
      </RowLink>,
    );
    expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
    unmount();

    renderWithTheme(
      <RowLink ref={childRef} asChild>
        <RouterLink href="/apps/2">App 2</RouterLink>
      </RowLink>,
    );
    expect(childRef.current).toHaveAttribute('data-router-link', '');
  });

  it('passes HTML attributes through', () => {
    renderWithTheme(
      <RowLink href="/apps/1" target="_blank" rel="noreferrer" aria-describedby="hint">
        App 1
      </RowLink>,
    );

    const link = screen.getByRole('link', { name: 'App 1' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer');
    expect(link).toHaveAttribute('aria-describedby', 'hint');
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithTheme(
      <table>
        <tbody>
          <tr>
            <td>
              <RowLink href="/apps/1">App 1</RowLink>
            </td>
            <td>
              <RowLink href="/apps/2" overlay={false}>
                App 2
              </RowLink>
            </td>
          </tr>
        </tbody>
      </table>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
