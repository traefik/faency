import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';
import { resetWarnings } from '@/utils/warnOnce';

import {
  AriaCaption,
  AriaTable,
  AriaTbody,
  AriaTd,
  AriaTfoot,
  AriaTh,
  AriaThead,
  AriaTr,
  AriaTrProps,
} from './AriaTable';

const renderWithTheme = (ui: React.ReactElement) => render(<FaencyProvider>{ui}</FaencyProvider>);

const BasicTable = (props: React.ComponentProps<typeof AriaTable>) => (
  <AriaTable aria-labelledby="users-caption" {...props}>
    <AriaCaption id="users-caption">Users</AriaCaption>
    <AriaThead>
      <AriaTr>
        <AriaTh>First name</AriaTh>
        <AriaTh>Role</AriaTh>
      </AriaTr>
    </AriaThead>
    <AriaTbody>
      <AriaTr>
        <AriaTd>John</AriaTd>
        <AriaTd subtle>Developer</AriaTd>
      </AriaTr>
    </AriaTbody>
    <AriaTfoot>
      <AriaTr>
        <AriaTd fullColSpan aria-colspan={2}>
          1 user
        </AriaTd>
      </AriaTr>
    </AriaTfoot>
  </AriaTable>
);

const inTbody = (row: React.ReactElement) =>
  renderWithTheme(
    <AriaTable aria-label="Users">
      <AriaTbody>{row}</AriaTbody>
    </AriaTable>,
  );

describe('AriaTable', () => {
  it('renders divs and spans with table roles', () => {
    renderWithTheme(<BasicTable />);

    const table = screen.getByRole('table', { name: 'Users' });
    expect(table.tagName).toBe('DIV');
    expect(screen.getAllByRole('rowgroup')).toHaveLength(3);
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getAllByRole('columnheader')[0].tagName).toBe('SPAN');
    expect(screen.getAllByRole('cell')[0].tagName).toBe('SPAN');
    expect(screen.getAllByRole('cell')).toHaveLength(3);
  });

  it('accepts every elevation and variant prop', () => {
    ([0, 1, 2, 3, 4, 5] as const).forEach((elevation) => {
      const { unmount } = renderWithTheme(<BasicTable elevation={elevation} />);
      expect(screen.getByRole('table')).toBeInTheDocument();
      unmount();
    });

    (['start', 'center', 'end'] as const).forEach((align) => {
      const { unmount } = inTbody(
        <AriaTr interactive active>
          <AriaTh align={align} size="2" weight="bold" variant="contrast" noWrap>
            Header
          </AriaTh>
          <AriaTd align={align} subtle>
            Cell
          </AriaTd>
        </AriaTr>,
      );
      expect(screen.getByRole('columnheader')).toHaveTextContent('Header');
      unmount();
    });
  });

  it('accepts hasCollapsibleChildren', () => {
    renderWithTheme(<BasicTable hasCollapsibleChildren />);

    expect(screen.getByRole('table')).not.toHaveAttribute('hasCollapsibleChildren');
  });

  it('merges className, css and style on every part', () => {
    renderWithTheme(
      <AriaTable aria-label="Users" className="t" css={{ mt: '$2' }} style={{ marginLeft: '4px' }}>
        <AriaThead className="h">
          <AriaTr className="r" css={{ p: '$1' }}>
            <AriaTh className="th" css={{ p: '$3' }} style={{ width: '50%' }}>
              Name
            </AriaTh>
          </AriaTr>
        </AriaThead>
        <AriaTbody>
          <AriaTr>
            <AriaTd className="td" css={{ p: '$2' }}>
              John
            </AriaTd>
          </AriaTr>
        </AriaTbody>
      </AriaTable>,
    );
    const table = screen.getByRole('table');
    const th = screen.getByRole('columnheader');
    const td = screen.getByRole('cell');

    expect(table.className).toContain('t');
    expect(styleOf(table).marginTop).toBe('var(--space-2)');
    expect(styleOf(table).marginLeft).toBe('4px');
    expect(screen.getAllByRole('rowgroup')[0].className).toContain('h');
    expect(screen.getAllByRole('row')[0].className).toContain('r');
    expect(th.className).toContain('th');
    expect(styleOf(th).padding).toBe('var(--space-3)');
    expect(styleOf(th).width).toBe('50%');
    expect(td.className).toContain('td');
    expect(styleOf(td).padding).toBe('var(--space-2)');
  });

  it('forwards refs', () => {
    const refs = {
      table: React.createRef<HTMLDivElement>(),
      caption: React.createRef<HTMLDivElement>(),
      thead: React.createRef<HTMLDivElement>(),
      tbody: React.createRef<HTMLDivElement>(),
      tfoot: React.createRef<HTMLDivElement>(),
      tr: React.createRef<HTMLDivElement>(),
      th: React.createRef<HTMLSpanElement>(),
      td: React.createRef<HTMLSpanElement>(),
      fullTd: React.createRef<HTMLSpanElement>(),
    };
    renderWithTheme(
      <AriaTable ref={refs.table} aria-label="Users">
        <AriaCaption ref={refs.caption}>Caption</AriaCaption>
        <AriaThead ref={refs.thead}>
          <AriaTr ref={refs.tr}>
            <AriaTh ref={refs.th}>Name</AriaTh>
          </AriaTr>
        </AriaThead>
        <AriaTbody ref={refs.tbody}>
          <AriaTr>
            <AriaTd ref={refs.td}>John</AriaTd>
          </AriaTr>
        </AriaTbody>
        <AriaTfoot ref={refs.tfoot}>
          <AriaTr>
            <AriaTd ref={refs.fullTd} fullColSpan>
              Total
            </AriaTd>
          </AriaTr>
        </AriaTfoot>
      </AriaTable>,
    );

    expect(refs.table.current).toHaveAttribute('role', 'table');
    expect(refs.caption.current?.tagName).toBe('DIV');
    expect(refs.thead.current).toHaveAttribute('role', 'rowgroup');
    expect(refs.tbody.current).toHaveAttribute('role', 'rowgroup');
    expect(refs.tfoot.current).toHaveAttribute('role', 'rowgroup');
    expect(refs.tr.current).toHaveAttribute('role', 'row');
    expect(refs.th.current).toHaveAttribute('role', 'columnheader');
    expect(refs.td.current).toHaveAttribute('role', 'cell');
    expect(refs.fullTd.current).toHaveAttribute('role', 'cell');
  });

  it('passes HTML attributes through', () => {
    const onClick = jest.fn();
    inTbody(
      <AriaTr data-testid="row" onClick={onClick}>
        <AriaTd aria-label="Cell">John</AriaTd>
      </AriaTr>,
    );

    fireEvent.click(screen.getByTestId('row'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('cell')).toHaveAttribute('aria-label', 'Cell');
  });

  describe('AriaTd with fullColSpan', () => {
    it('renders its content once, after an empty hidden filler', () => {
      inTbody(
        <AriaTr>
          <AriaTd fullColSpan id="total" aria-colspan={2} data-testid="total">
            <input aria-label="Total" />
          </AriaTd>
        </AriaTr>,
      );
      const row = screen.getByRole('row');
      const [filler, cell] = Array.from(row.children);

      expect(screen.getAllByRole('cell')).toEqual([cell]);
      expect(screen.getByTestId('total')).toBe(cell);
      expect(screen.getAllByLabelText('Total')).toHaveLength(1);
      expect(cell).toHaveAttribute('id', 'total');
      expect(cell).toHaveAttribute('data-full-col-span');
      expect(filler).toHaveAttribute('aria-hidden', 'true');
      expect(filler).toBeEmptyDOMElement();
      expect(filler.attributes).toHaveLength(3);
    });

    it('makes the filler as tall as the cell, and follows its size', () => {
      let resize: () => void = () => {};
      const { ResizeObserver } = window;
      window.ResizeObserver = class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      } as unknown as typeof window.ResizeObserver;
      let cellHeight = 48;
      const offsetHeight = jest
        .spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
        .mockImplementation(() => cellHeight);

      inTbody(
        <AriaTr>
          <AriaTd fullColSpan>Total</AriaTd>
        </AriaTr>,
      );
      const [filler] = Array.from(screen.getByRole('row').children) as HTMLElement[];
      expect(styleOf(filler).height).toBe('48px');

      cellHeight = 96;
      act(() => resize());
      expect(styleOf(filler).height).toBe('96px');

      offsetHeight.mockRestore();
      window.ResizeObserver = ResizeObserver;
    });

    it('throws when the row has other cells, including the ones the row adds', () => {
      jest.spyOn(console, 'error').mockImplementation(() => {});

      [
        <AriaTr key="cells">
          <AriaTd fullColSpan>Total</AriaTd>
          <AriaTd>Other</AriaTd>
        </AriaTr>,
        <AriaTr key="empty" emptyFirstColumn>
          <AriaTd fullColSpan>Total</AriaTd>
        </AriaTr>,
        <AriaTr key="toggle" collapsedContent="Details">
          <AriaTd fullColSpan>Total</AriaTd>
        </AriaTr>,
      ].forEach((row) => {
        expect(() => inTbody(row)).toThrow('must be the only cell of its row');
      });

      jest.restoreAllMocks();
    });
  });

  describe('AriaTr', () => {
    it('adds an empty first cell', () => {
      inTbody(
        <AriaTr emptyFirstColumn>
          <AriaTd>John</AriaTd>
        </AriaTr>,
      );
      expect(screen.getAllByRole('cell')).toHaveLength(2);
      expect(screen.getAllByRole('cell')[0]).toBeEmptyDOMElement();
    });

    it('keeps the empty first cell of a header row a data cell, as that column has no header', () => {
      renderWithTheme(
        <AriaTable aria-label="Users">
          <AriaThead>
            <AriaTr emptyFirstColumn tableHead>
              <AriaTh>Name</AriaTh>
            </AriaTr>
          </AriaThead>
        </AriaTable>,
      );

      expect(screen.getAllByRole('columnheader')).toHaveLength(1);
      expect(screen.getByRole('cell')).toBeEmptyDOMElement();
    });

    it('renders collapsible content closed, in a full-width cell of its own row', () => {
      inTbody(
        <AriaTr collapsedContent="Details">
          <AriaTd>John</AriaTd>
          <AriaTd>Doe</AriaTd>
        </AriaTr>,
      );
      const [row, contentRow] = screen.getAllByRole('row');
      const contentCell = within(contentRow).getByRole('cell');

      expect(within(row).getAllByRole('cell')).toHaveLength(3);
      expect(row).toHaveAttribute('data-collapsed');
      expect(contentRow).not.toHaveAttribute('data-open');
      expect(contentCell).toHaveAttribute('data-full-col-span');
      expect(contentCell).toHaveAttribute('data-closed');
      expect(contentCell).toHaveTextContent('Details');
      expect(screen.getAllByText('Details')).toHaveLength(1);
    });

    it('opens and closes the content from the expand button without clicking the row', () => {
      const onRowClick = jest.fn();
      inTbody(
        <AriaTr collapsedContent="Details" onClick={onRowClick}>
          <AriaTd>John</AriaTd>
        </AriaTr>,
      );
      const [row, contentRow] = screen.getAllByRole('row');
      const button = screen.getByRole('button', { name: 'Expand row' });
      const contentCell = within(contentRow).getByRole('cell');

      expect(button).toHaveAttribute('aria-expanded', 'false');
      expect(button).toHaveAttribute('aria-controls', contentCell.id);

      fireEvent.click(button);
      expect(row).not.toHaveAttribute('data-collapsed');
      expect(contentRow).toHaveAttribute('data-open');
      expect(button).toHaveAttribute('aria-expanded', 'true');
      expect(contentCell).not.toHaveAttribute('data-closed');

      fireEvent.click(button);
      expect(row).toHaveAttribute('data-collapsed');
      expect(button).toHaveAttribute('aria-expanded', 'false');
      expect(contentCell).toHaveAttribute('data-closed');

      expect(onRowClick).not.toHaveBeenCalled();
    });

    it('expands the row with the keyboard', async () => {
      inTbody(
        <AriaTr collapsedContent="Details">
          <AriaTd>John</AriaTd>
        </AriaTr>,
      );

      await userEvent.tab();
      const button = screen.getByRole('button', { name: 'Expand row' });
      expect(button).toHaveFocus();

      await userEvent.keyboard('{Enter}');
      expect(button).toHaveAttribute('aria-expanded', 'true');

      await userEvent.keyboard(' ');
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });

    it('names the expand button with expandLabel', () => {
      inTbody(
        <AriaTr collapsedContent="Details" expandLabel="Show details of John">
          <AriaTd>John</AriaTd>
        </AriaTr>,
      );

      expect(screen.getByRole('button', { name: 'Show details of John' })).toBeInTheDocument();
    });

    it('renders both the empty cell and the expand button when asked for both', () => {
      inTbody(
        <AriaTr emptyFirstColumn collapsedContent="Details">
          <AriaTd>John</AriaTd>
        </AriaTr>,
      );
      const [row] = screen.getAllByRole('row');

      expect(within(row).getAllByRole('cell')).toHaveLength(3);
      expect(within(row).getByRole('button', { name: 'Expand row' })).toBeInTheDocument();
    });

    it('updates the first cells when their props change', () => {
      const { rerender } = inTbody(
        <AriaTr>
          <AriaTd>John</AriaTd>
        </AriaTr>,
      );
      expect(screen.queryByRole('button')).not.toBeInTheDocument();

      rerender(
        <FaencyProvider>
          <AriaTable aria-label="Users">
            <AriaTbody>
              <AriaTr collapsedContent="Details" expandLabel="Show John">
                <AriaTd>John</AriaTd>
              </AriaTr>
            </AriaTbody>
          </AriaTable>
        </FaencyProvider>,
      );
      expect(screen.getByRole('button', { name: 'Show John' })).toBeInTheDocument();
    });

    describe('with href', () => {
      const RouterLink = React.forwardRef<
        HTMLAnchorElement,
        { href: string; children?: React.ReactNode } & Record<string, unknown>
      >(({ href, children, ...props }, ref) => (
        <a ref={ref} href={href} data-router-link="" {...props}>
          {children}
        </a>
      ));
      RouterLink.displayName = 'RouterLink';

      const renderRow = (props: Partial<AriaTrProps>) =>
        inTbody(
          <AriaTr {...props}>
            <AriaTd>api-1</AriaTd>
            <AriaTd>Published</AriaTd>
          </AriaTr>,
        );

      it('puts the first cell in a row link', () => {
        renderRow({ href: '/apis/api-1' });

        const link = screen.getByRole('link', { name: 'api-1' });
        expect(link).toHaveAttribute('href', '/apis/api-1');
        expect(link).toHaveAttribute('data-row-link');
        expect(screen.getAllByRole('link')).toHaveLength(1);
      });

      it('puts the cell at linkCell in the row link', () => {
        renderRow({ href: '/apis/api-1', linkCell: 1 });

        expect(screen.getByRole('link', { name: 'Published' })).toHaveAttribute(
          'href',
          '/apis/api-1',
        );
      });

      it('renders the link with linkAs and linkProps', () => {
        renderRow({
          href: '/apis/api-1',
          linkAs: RouterLink,
          linkProps: { 'data-return-to': '/apis' },
        });

        const link = screen.getByRole('link', { name: 'api-1' });
        expect(link).toHaveAttribute('data-router-link');
        expect(link).toHaveAttribute('data-row-link');
        expect(link).toHaveAttribute('data-return-to', '/apis');
      });

      it('opens a link without overlay on a click on the row', async () => {
        const onRowClick = jest.fn();
        inTbody(
          <AriaTr href="#api-1" linkOverlay={false} onClick={onRowClick}>
            <AriaTd>api-1</AriaTd>
            <AriaTd>Published</AriaTd>
          </AriaTr>,
        );
        const link = screen.getByRole('link', { name: 'api-1' });
        const onLinkClick = jest.fn((event: MouseEvent) => event.preventDefault());
        link.addEventListener('click', onLinkClick);

        expect(link).toHaveAttribute('data-row-link', 'click');
        expect(screen.getByRole('row')).not.toHaveAttribute('linkOverlay');

        await userEvent.click(screen.getByText('Published'));

        expect(onRowClick).toHaveBeenCalledTimes(1);
        expect(onLinkClick).toHaveBeenCalledTimes(1);
      });

      it('warns when the cell at linkCell is not an AriaTd', () => {
        resetWarnings();
        const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
        inTbody(
          <AriaTr href="/apis/api-1">
            <AriaTh>api-1</AriaTh>
          </AriaTr>,
        );

        expect(warn).toHaveBeenCalledWith(
          'AriaTr: the child at linkCell 0 is not an AriaTd, so the row has no link. Use an AriaTd for that cell.',
        );
        warn.mockRestore();
      });

      it('renders no link without href', () => {
        renderRow({});

        expect(screen.queryByRole('link')).not.toBeInTheDocument();
      });

      it('does not follow the row link when the row is expanded', async () => {
        inTbody(
          <AriaTr href="#api-1" collapsedContent="More about api-1">
            <AriaTd>api-1</AriaTd>
          </AriaTr>,
        );
        const onLinkClick = jest.fn((event: MouseEvent) => event.preventDefault());
        screen.getByRole('link', { name: 'api-1' }).addEventListener('click', onLinkClick);

        await userEvent.click(screen.getByRole('button', { name: 'Expand row' }));

        expect(screen.getByRole('button', { name: 'Expand row' })).toHaveAttribute(
          'aria-expanded',
          'true',
        );
        expect(onLinkClick).not.toHaveBeenCalled();
      });

      it('has no accessibility violations', async () => {
        const { container } = renderRow({ href: '/apis/api-1' });

        expect(await axe(container)).toHaveNoViolations();
      });
    });
  });

  describe('AriaTh sorting', () => {
    const renderHeader = (props: React.ComponentProps<typeof AriaTh>) =>
      renderWithTheme(
        <AriaTable aria-label="Users">
          <AriaThead>
            <AriaTr>
              <AriaTh {...props}>Name</AriaTh>
            </AriaTr>
          </AriaThead>
        </AriaTable>,
      );

    it('renders no button without onSort', () => {
      renderHeader({});

      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      expect(screen.getByRole('columnheader')).not.toHaveAttribute('aria-sort');
    });

    it('puts the content in a sort button with onSort', () => {
      renderHeader({ onSort: jest.fn() });

      expect(screen.getByRole('button', { name: 'Name' })).toBeInTheDocument();
      expect(screen.getByRole('columnheader')).not.toHaveAttribute('aria-sort');
    });

    it('sets aria-sort only on the sorted column', () => {
      (
        [
          ['asc', 'ascending'],
          ['desc', 'descending'],
        ] as const
      ).forEach(([sort, ariaSort]) => {
        const { unmount } = renderHeader({ sort, onSort: jest.fn() });
        expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', ariaSort);
        unmount();
      });
    });

    it('calls onSort on click, Enter and Space', async () => {
      const onSort = jest.fn();
      renderHeader({ onSort });
      const button = screen.getByRole('button', { name: 'Name' });

      await userEvent.click(button);
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard(' ');

      expect(onSort).toHaveBeenCalledTimes(3);
    });

    it('has no accessibility violations', async () => {
      const { container } = renderHeader({ sort: 'asc', onSort: jest.fn() });

      expect(await axe(container)).toHaveNoViolations();
    });
  });

  it('works in light and dark themes', () => {
    (['light', 'dark'] as const).forEach((theme) => {
      const { unmount } = render(
        <FaencyProvider defaultTheme={theme}>
          <BasicTable />
        </FaencyProvider>,
      );
      expect(screen.getByRole('table')).toBeInTheDocument();
      unmount();
    });
  });

  it('works with every primary color', () => {
    (['neon', 'blue', 'orange', 'red', 'green', 'deepBlue', 'grayBlue'] as const).forEach(
      (primaryColor) => {
        const { unmount } = render(
          <FaencyProvider primaryColor={primaryColor}>
            <BasicTable />
          </FaencyProvider>,
        );
        expect(screen.getByRole('table')).toBeInTheDocument();
        unmount();
      },
    );
  });

  it('has no accessibility violations with collapsible rows and an empty header cell', async () => {
    const { container } = renderWithTheme(
      <AriaTable aria-label="Users" hasCollapsibleChildren>
        <AriaThead>
          <AriaTr emptyFirstColumn tableHead>
            <AriaTh>Name</AriaTh>
            <AriaTh>Role</AriaTh>
            <AriaTh>Status</AriaTh>
          </AriaTr>
        </AriaThead>
        <AriaTbody>
          {['John', 'Jane', 'Jim'].map((name) => (
            <AriaTr key={name} collapsedContent={`About ${name}`}>
              <AriaTd>{name}</AriaTd>
              <AriaTd>Developer</AriaTd>
              <AriaTd>Active</AriaTd>
            </AriaTr>
          ))}
        </AriaTbody>
      </AriaTable>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithTheme(<BasicTable />);

    expect(await axe(container)).toHaveNoViolations();
  });

  it('should treat a numeric size like its string key', () => {
    const { container: numeric } = renderWithTheme(
      <AriaTable aria-labelledby="caption">
        <AriaCaption id="caption" size={2}>
          Users
        </AriaCaption>
        <AriaThead>
          <div role="row">
            <AriaTh size={2}>Name</AriaTh>
          </div>
        </AriaThead>
      </AriaTable>,
    );
    const { container: string } = renderWithTheme(
      <AriaTable aria-labelledby="caption">
        <AriaCaption id="caption" size="2">
          Users
        </AriaCaption>
        <AriaThead>
          <div role="row">
            <AriaTh size="2">Name</AriaTh>
          </div>
        </AriaThead>
      </AriaTable>,
    );

    expect(numeric.innerHTML).toContain('size-string-2');
    expect(numeric.innerHTML).toBe(string.innerHTML);
  });

  it('should pass a numeric elevation to the recipe as its string key', () => {
    const { container } = renderWithTheme(<AriaTable elevation={2} aria-label="Users" />);

    expect(container.innerHTML).toContain('elevation-string-2');
  });
});
