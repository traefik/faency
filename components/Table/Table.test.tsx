import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import React from 'react';

import { styleOf } from '@/styles/styleOf';
import { FaencyProvider } from '@/styles/themeContext';
import { resetWarnings } from '@/utils/warnOnce';

import { Tooltip } from '@/components/Tooltip';

import { Caption, Table, Tbody, Td, Tfoot, Th, Thead, Tr, TrProps } from './Table';

const renderWithTheme = (ui: React.ReactElement) => render(<FaencyProvider>{ui}</FaencyProvider>);

const BasicTable = (props: React.ComponentProps<typeof Table>) => (
  <Table {...props}>
    <Caption>Users</Caption>
    <Thead>
      <Tr>
        <Th>First name</Th>
        <Th>Role</Th>
      </Tr>
    </Thead>
    <Tbody>
      <Tr>
        <Td>John</Td>
        <Td subtle>Developer</Td>
      </Tr>
    </Tbody>
    <Tfoot>
      <Tr>
        <Td colSpan={2}>1 user</Td>
      </Tr>
    </Tfoot>
  </Table>
);

const inTbody = (row: React.ReactElement) =>
  renderWithTheme(
    <Table>
      <Tbody>{row}</Tbody>
    </Table>,
  );

describe('Table', () => {
  it('renders native table elements', () => {
    const { container } = renderWithTheme(<BasicTable />);

    expect(screen.getByRole('table', { name: 'Users' })).toBeInTheDocument();
    expect(container.querySelector('caption')).toHaveTextContent('Users');
    expect(container.querySelectorAll('thead, tbody, tfoot')).toHaveLength(3);
    expect(screen.getAllByRole('columnheader')).toHaveLength(2);
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getAllByRole('cell')).toHaveLength(3);
  });

  it('accepts every elevation and variant prop', () => {
    ([0, 1, 2, 3, 4, 5] as const).forEach((elevation) => {
      const { unmount } = renderWithTheme(<BasicTable elevation={elevation} />);
      expect(screen.getByRole('table')).toBeInTheDocument();
      unmount();
    });

    (['start', 'center', 'end'] as const).forEach((align) => {
      const { unmount } = renderWithTheme(
        <Table>
          <Tbody>
            <Tr interactive active>
              <Th align={align} size="2" weight="bold" variant="contrast" noWrap>
                Header
              </Th>
              <Td align={align} subtle>
                Cell
              </Td>
            </Tr>
          </Tbody>
        </Table>,
      );
      expect(screen.getByText('Header').tagName).toBe('TH');
      unmount();
    });
  });

  it('accepts the transform variants on Th, including none', () => {
    (['capitalize', 'capitalizeWords', 'uppercase', undefined] as const).forEach((transform) => {
      const { unmount } = renderWithTheme(
        <Table>
          <Thead>
            <Tr>
              <Th transform={transform}>first name</Th>
            </Tr>
          </Thead>
        </Table>,
      );
      expect(screen.getByRole('columnheader')).toHaveTextContent('first name');
      unmount();
    });
  });

  it('merges className, css and style on every part', () => {
    renderWithTheme(
      <Table className="t" css={{ mt: '$2' }} style={{ marginLeft: '4px' }}>
        <Thead className="h" css={{ p: '$1' }}>
          <Tr className="r" css={{ p: '$1' }}>
            <Th className="th" css={{ p: '$3' }} style={{ width: '50%' }}>
              Name
            </Th>
          </Tr>
        </Thead>
        <Tbody className="b">
          <Tr>
            <Td className="td" css={{ p: '$2' }}>
              John
            </Td>
          </Tr>
        </Tbody>
      </Table>,
    );
    const table = screen.getByRole('table');
    const th = screen.getByRole('columnheader');
    const td = screen.getByRole('cell');

    expect(table.className).toContain('t');
    expect(styleOf(table).marginTop).toBe('var(--space-2)');
    expect(styleOf(table).marginLeft).toBe('4px');
    expect(table.querySelector('thead')?.className).toContain('h');
    expect(table.querySelector('tbody')?.className).toContain('b');
    expect(th.className).toContain('th');
    expect(styleOf(th).padding).toBe('var(--space-3)');
    expect(styleOf(th).width).toBe('50%');
    expect(td.className).toContain('td');
    expect(styleOf(td).padding).toBe('var(--space-2)');
  });

  it('forwards refs to the native elements', () => {
    const refs = {
      table: React.createRef<HTMLTableElement>(),
      caption: React.createRef<HTMLTableCaptionElement>(),
      thead: React.createRef<HTMLTableSectionElement>(),
      tbody: React.createRef<HTMLTableSectionElement>(),
      tfoot: React.createRef<HTMLTableSectionElement>(),
      tr: React.createRef<HTMLTableRowElement>(),
      th: React.createRef<HTMLTableCellElement>(),
      td: React.createRef<HTMLTableCellElement>(),
    };
    renderWithTheme(
      <Table ref={refs.table}>
        <Caption ref={refs.caption}>Caption</Caption>
        <Thead ref={refs.thead}>
          <Tr ref={refs.tr}>
            <Th ref={refs.th}>Name</Th>
          </Tr>
        </Thead>
        <Tbody ref={refs.tbody}>
          <Tr>
            <Td ref={refs.td}>John</Td>
          </Tr>
        </Tbody>
        <Tfoot ref={refs.tfoot} />
      </Table>,
    );

    expect(refs.table.current).toBeInstanceOf(HTMLTableElement);
    expect(refs.caption.current).toBeInstanceOf(HTMLTableCaptionElement);
    expect(refs.thead.current?.tagName).toBe('THEAD');
    expect(refs.tbody.current?.tagName).toBe('TBODY');
    expect(refs.tfoot.current?.tagName).toBe('TFOOT');
    expect(refs.tr.current).toBeInstanceOf(HTMLTableRowElement);
    expect(refs.th.current?.tagName).toBe('TH');
    expect(refs.td.current?.tagName).toBe('TD');
  });

  it('passes HTML attributes through', () => {
    const onClick = jest.fn();
    inTbody(
      <Tr data-testid="row" onClick={onClick}>
        <Td colSpan={2} aria-label="Cell">
          John
        </Td>
      </Tr>,
    );

    fireEvent.click(screen.getByTestId('row'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('cell')).toHaveAttribute('colspan', '2');
    expect(screen.getByRole('cell')).toHaveAttribute('aria-label', 'Cell');
  });

  describe('Tr', () => {
    it('adds an empty first cell', () => {
      inTbody(
        <Tr emptyFirstColumn>
          <Td>John</Td>
        </Tr>,
      );
      expect(screen.getAllByRole('cell')).toHaveLength(2);
      expect(screen.getAllByRole('cell')[0]).toBeEmptyDOMElement();
    });

    it('keeps the empty first cell of a header row a data cell, as that column has no header', () => {
      renderWithTheme(
        <Table>
          <Thead>
            <Tr emptyFirstColumn tableHead>
              <Th>Name</Th>
            </Tr>
          </Thead>
        </Table>,
      );
      const [emptyCell] = screen.getAllByRole('cell');

      expect(screen.getAllByRole('columnheader')).toHaveLength(1);
      expect(emptyCell.tagName).toBe('TD');
      expect(emptyCell).toBeEmptyDOMElement();
    });

    it('has no accessibility violations with collapsible rows and an empty header cell', async () => {
      const { container } = renderWithTheme(
        <Table>
          <Caption>Users</Caption>
          <Thead>
            <Tr emptyFirstColumn tableHead>
              <Th>Name</Th>
              <Th>Role</Th>
              <Th>Status</Th>
            </Tr>
          </Thead>
          <Tbody>
            {['John', 'Jane', 'Jim'].map((name) => (
              <Tr key={name} collapsedContent={`About ${name}`} collapsedContentColSpan={4}>
                <Td>{name}</Td>
                <Td>Developer</Td>
                <Td>Active</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>,
      );

      expect(await axe(container)).toHaveNoViolations();
    });

    it('renders collapsible content closed, in a row spanning collapsedContentColSpan', () => {
      inTbody(
        <Tr collapsedContent="Details" collapsedContentColSpan={3} data-testid="row">
          <Td>John</Td>
          <Td>Doe</Td>
        </Tr>,
      );
      const [row, contentRow] = screen.getAllByRole('row');
      const contentCell = within(contentRow).getByRole('cell');

      expect(within(row).getAllByRole('cell')).toHaveLength(3);
      expect(row).toHaveAttribute('data-collapsed');
      expect(contentCell).toHaveAttribute('colspan', '3');
      expect(contentCell).toHaveAttribute('data-closed');
      expect(contentCell).toHaveTextContent('Details');
    });

    it('opens and closes the content from the expand button without clicking the row', () => {
      const onRowClick = jest.fn();
      inTbody(
        <Tr collapsedContent="Details" onClick={onRowClick}>
          <Td>John</Td>
        </Tr>,
      );
      const [row, contentRow] = screen.getAllByRole('row');
      const button = screen.getByRole('button', { name: 'Expand row' });
      const contentCell = within(contentRow).getByRole('cell');

      expect(button).toHaveAttribute('aria-expanded', 'false');
      expect(button).toHaveAttribute('aria-controls', contentCell.id);

      fireEvent.click(button);
      expect(row).not.toHaveAttribute('data-collapsed');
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
        <Tr collapsedContent="Details">
          <Td>John</Td>
        </Tr>,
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
        <Tr collapsedContent="Details" expandLabel="Show details of John">
          <Td>John</Td>
        </Tr>,
      );

      expect(screen.getByRole('button', { name: 'Show details of John' })).toBeInTheDocument();
    });

    it('renders both the empty cell and the expand button when asked for both', () => {
      inTbody(
        <Tr emptyFirstColumn collapsedContent="Details">
          <Td>John</Td>
        </Tr>,
      );
      const [row] = screen.getAllByRole('row');

      expect(within(row).getAllByRole('cell')).toHaveLength(3);
      expect(within(row).getByRole('button', { name: 'Expand row' })).toBeInTheDocument();
    });

    it('keeps css and style when collapsible', () => {
      inTbody(
        <Tr collapsedContent="Details" css={{ p: '$2' }} style={{ color: 'red' }}>
          <Td>John</Td>
        </Tr>,
      );
      const [row] = screen.getAllByRole('row');

      expect(styleOf(row).padding).toBe('var(--space-2)');
      expect(styleOf(row).color).toBe('red');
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

      const renderRow = (props: Partial<TrProps>) =>
        inTbody(
          <Tr {...props}>
            <Td>api-1</Td>
            <Td>Published</Td>
          </Tr>,
        );

      it('puts the first cell in a row link and makes the row interactive', () => {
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
          <Tr href="#api-1" linkOverlay={false} onClick={onRowClick}>
            <Td>api-1</Td>
            <Td>Published</Td>
          </Tr>,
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

      it('opens a link with overlay on a click on a tooltip trigger raised above it', async () => {
        inTbody(
          <Tr href="#api-1">
            <Td>api-1</Td>
            <Td>
              <Tooltip content="Gateway is offline">
                <span>Offline</span>
              </Tooltip>
            </Td>
          </Tr>,
        );
        const link = screen.getByRole('link', { name: 'api-1' });
        const onLinkClick = jest.fn((event: MouseEvent) => event.preventDefault());
        link.addEventListener('click', onLinkClick);

        expect(screen.getByText('Offline')).toHaveAttribute('data-faency-tooltip-trigger');

        await userEvent.click(screen.getByText('Offline'));

        expect(onLinkClick).toHaveBeenCalledTimes(1);
      });

      it('warns when the cell at linkCell is not a Td', () => {
        resetWarnings();
        const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
        inTbody(
          <Tr href="/apis/api-1">
            <Th>api-1</Th>
          </Tr>,
        );

        expect(warn).toHaveBeenCalledWith(
          'Tr: the child at linkCell 0 is not a Td, so the row has no link. Use a Td for that cell.',
        );
        warn.mockRestore();
      });

      it('renders no link without href', () => {
        renderRow({});

        expect(screen.queryByRole('link')).not.toBeInTheDocument();
      });

      it('does not follow the row link when the row is expanded', async () => {
        inTbody(
          <Tr href="#api-1" collapsedContent="More about api-1">
            <Td>api-1</Td>
          </Tr>,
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

  describe('Th sorting', () => {
    const renderHeader = (props: React.ComponentProps<typeof Th>) =>
      renderWithTheme(
        <Table>
          <Thead>
            <Tr>
              <Th {...props}>Name</Th>
            </Tr>
          </Thead>
        </Table>,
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

  it('has no accessibility violations', async () => {
    const { container } = renderWithTheme(<BasicTable />);

    expect(await axe(container)).toHaveNoViolations();
  });

  it('should treat a numeric size like its string key', () => {
    const { container: numeric } = renderWithTheme(
      <Table>
        <Caption size={2}>Users</Caption>
        <Thead>
          <tr>
            <Th size={2}>Name</Th>
          </tr>
        </Thead>
      </Table>,
    );
    const { container: string } = renderWithTheme(
      <Table>
        <Caption size="2">Users</Caption>
        <Thead>
          <tr>
            <Th size="2">Name</Th>
          </tr>
        </Thead>
      </Table>,
    );

    expect(numeric.innerHTML).toContain('size-string-2');
    expect(numeric.innerHTML).toBe(string.innerHTML);
  });

  it('should pass a numeric elevation to the recipe as its string key', () => {
    const { container } = renderWithTheme(<Table elevation={2} />);

    expect(container.innerHTML).toContain('elevation-string-2');
  });
});
