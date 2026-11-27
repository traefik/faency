// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React, { useCallback, useMemo, useState } from 'react';

import { VerticalAlignment as AriaTableStory } from '../AriaTable/AriaTable.stories';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Flex } from '../Flex';
import { H1 } from '../Heading';
import { Link } from '../Link';
import { Text } from '../Text';
import { Tooltip } from '../Tooltip';
import { VisuallyHidden } from '../VisuallyHidden';
import {
  Caption,
  Table,
  TableProps,
  Tbody,
  Td,
  TdProps,
  Tfoot,
  Th,
  Thead,
  ThProps,
  Tr,
} from './Table';
import { sortRows, useTableSort } from './useTableSort';

type TableStoryArgs = TableProps & {
  transform?: ThProps['transform'];
  interactive?: boolean;
};

const Component: Meta<typeof Table> = {
  title: 'Components/Table',
  component: Table,
  argTypes: {
    elevation: {
      control: 'inline-radio',
      options: ['0', '1', '2', '3', '4', '5'],
    },
  },
};

export const Basic: StoryFn<TableStoryArgs> = ({ transform, ...args }) => (
  <Table {...args}>
    <Thead>
      <Tr>
        <Th transform={transform}>first name</Th>
        <Th transform={transform}>last name</Th>
        <Th transform={transform}>Status</Th>
        <Th transform={transform}>Role</Th>
      </Tr>
    </Thead>
    <Tbody>
      <Tr>
        <Td>John</Td>
        <Td>Doe</Td>
        <Td>
          <Badge variant="green">Connected</Badge>
        </Td>
        <Td>Developer</Td>
      </Tr>
      <Tr>
        <Td>Johnny</Td>
        <Td>Depp</Td>
        <Td>
          <Badge variant="orange">AFK</Badge>
        </Td>
        <Td>Actor</Td>
      </Tr>
      <Tr>
        <Td>Natalie</Td>
        <Td>Portman</Td>
        <Td>
          <Badge variant="green">Connected</Badge>
        </Td>
        <Td>Actor</Td>
      </Tr>
      <Tr>
        <Td>Luke</Td>
        <Td>Skywalker</Td>
        <Td>
          <Badge variant="red">Disconnected</Badge>
        </Td>
        <Td>Star wars</Td>
      </Tr>
    </Tbody>
  </Table>
);

Basic.args = {
  transform: 'capitalize',
};
Basic.argTypes = {
  transform: {
    control: 'inline-radio',
    options: ['capitalize', 'capitalizeWords', 'uppercase', 'none'],
    mapping: {
      capitalize: 'capitalize',
      capitalizeWords: 'capitalizeWords',
      uppercase: 'uppercase',
      none: '',
    },
  },
};

export const Alignment: StoryFn<{ align?: TdProps['align'] }> = (args) => (
  <Table>
    <Thead>
      <Tr>
        <Th {...args}>First name</Th>
        <Th {...args}>Last name</Th>
        <Th {...args}>Status</Th>
        <Th {...args}>Role</Th>
      </Tr>
    </Thead>
    <Tbody>
      <Tr>
        <Td {...args}>John</Td>
        <Td {...args}>Doe</Td>
        <Td {...args}>
          <Badge variant="green">Connected</Badge>
        </Td>
        <Td {...args}>Developer</Td>
      </Tr>
      <Tr>
        <Td {...args}>Johnny</Td>
        <Td {...args}>Depp</Td>
        <Td {...args}>
          <Badge variant="orange">AFK</Badge>
        </Td>
        <Td {...args}>Actor</Td>
      </Tr>
      <Tr>
        <Td {...args}>Natalie</Td>
        <Td {...args}>Portman</Td>
        <Td {...args}>
          <Badge variant="green">Connected</Badge>
        </Td>
        <Td {...args}>Actor</Td>
      </Tr>
      <Tr>
        <Td {...args}>Luke</Td>
        <Td {...args}>Skywalker</Td>
        <Td {...args}>
          <Badge variant="red">Disconnected</Badge>
        </Td>
        <Td {...args}>Star wars</Td>
      </Tr>
    </Tbody>
  </Table>
);

Alignment.argTypes = {
  align: {
    control: 'inline-radio',
    options: ['start', 'center', 'end'],
  },
};

Alignment.args = {
  align: 'start',
};

export const Interactive: StoryFn<TableStoryArgs> = ({ interactive, ...args }) => {
  const [selectedRow, setSelectedRow] = useState(3);
  const makeSelectableRowProps = useCallback(
    (rowNum: number) => ({
      active: selectedRow === rowNum,
      onClick: () => setSelectedRow(rowNum),
    }),
    [selectedRow, setSelectedRow],
  );

  return (
    <Flex direction="column" gap={4}>
      <Table {...args}>
        <Thead>
          <Tr>
            <Th>First name</Th>
            <Th>Last name</Th>
            <Th>Status</Th>
            <Th>Role</Th>
          </Tr>
        </Thead>
        <Tbody>
          <Tr interactive={interactive} {...makeSelectableRowProps(1)}>
            <Td>John</Td>
            <Td>Doe</Td>
            <Td>
              <Badge variant="green">Connected</Badge>
            </Td>
            <Td subtle>Developer</Td>
          </Tr>
          <Tr interactive={interactive} {...makeSelectableRowProps(2)}>
            <Td>Johnny</Td>
            <Td>Depp</Td>
            <Td subtle>
              <Badge variant="orange">AFK</Badge>
            </Td>
            <Td subtle>Actor</Td>
          </Tr>
          <Tr interactive={interactive} {...makeSelectableRowProps(3)}>
            <Td>Natalie</Td>
            <Td>Portman</Td>
            <Td>
              <Badge variant="green">Connected</Badge>
            </Td>
            <Td subtle>Actor</Td>
          </Tr>
          <Tr interactive={interactive} {...makeSelectableRowProps(4)}>
            <Td>Luke</Td>
            <Td>Skywalker</Td>
            <Td>
              <Badge variant="red">Disconnected</Badge>
            </Td>
            <Td subtle>Star Wars</Td>
          </Tr>
        </Tbody>
        <Tfoot>
          <Tr>
            <Td colSpan={4} css={{ textAlign: 'center' }}>
              <Button
                ghost
                variant="secondary"
                css={{ fontSize: '$1', height: '$5', boxShadow: 'none' }}
              >
                Load more...
              </Button>
            </Td>
          </Tr>
        </Tfoot>
      </Table>
      <Table {...args}>
        <Thead>
          <Tr>
            <Th>First name</Th>
            <Th>Last name</Th>
            <Th>Status</Th>
            <Th>Role</Th>
          </Tr>
        </Thead>
        <Tbody>
          <Tr interactive={interactive} {...makeSelectableRowProps(5)}>
            <Td>John</Td>
            <Td>Doe</Td>
            <Td>
              <Badge variant="green">Connected</Badge>
            </Td>
            <Td subtle>Developer</Td>
          </Tr>
          <Tr interactive={interactive} {...makeSelectableRowProps(6)}>
            <Td>Johnny</Td>
            <Td>Depp</Td>
            <Td subtle>
              <Badge variant="orange">AFK</Badge>
            </Td>
            <Td subtle>Actor</Td>
          </Tr>
          <Tr interactive={interactive} {...makeSelectableRowProps(7)}>
            <Td>Natalie</Td>
            <Td>Portman</Td>
            <Td>
              <Badge variant="green">Connected</Badge>
            </Td>
            <Td subtle>Actor</Td>
          </Tr>
          <Tr interactive={interactive} {...makeSelectableRowProps(8)}>
            <Td>Luke</Td>
            <Td>Skywalker</Td>
            <Td>
              <Badge variant="red">Disconnected</Badge>
            </Td>
            <Td subtle>Star Wars</Td>
          </Tr>
        </Tbody>
      </Table>
    </Flex>
  );
};

Interactive.args = {
  interactive: true,
  elevation: '1',
};

export const Links: StoryFn<TableStoryArgs> = (args) => (
  <Table aria-label="Subscriptions" {...args}>
    <Thead>
      <Tr emptyFirstColumn tableHead>
        <Th>Application</Th>
        <Th>Subscription</Th>
        <Th>Status</Th>
        <Th>Actions</Th>
      </Tr>
    </Thead>
    <Tbody>
      <Tr
        href="#sub-41"
        linkCell={1}
        collapsedContent={<Text>Additional description for this row.</Text>}
        collapsedContentColSpan={5}
      >
        <Td>
          <Link href="#app-1">app-1</Link>
        </Td>
        <Td>sub-41</Td>
        <Td>
          <Badge variant="green">Active</Badge>
        </Td>
        <Td />
      </Tr>
      <Tr emptyFirstColumn href="#sub-42" linkCell={1}>
        <Td>
          <Link href="#app-2">app-2</Link>
        </Td>
        <Td>sub-42</Td>
        <Td>
          <Badge variant="orange">Pending</Badge>
        </Td>
        <Td>
          <Button size="small" variant="secondary">
            Approve
          </Button>
        </Td>
      </Tr>
      <Tr emptyFirstColumn href="#sub-43" linkCell={1} linkOverlay={false}>
        <Td>
          <Link href="#app-3">app-3</Link>
        </Td>
        <Td>sub-43</Td>
        <Td>
          <Tooltip content="Renewed on 2026-11-01">
            <Text>Renewed</Text>
          </Tooltip>
        </Td>
        <Td />
      </Tr>
    </Tbody>
  </Table>
);
Links.parameters = {
  docs: {
    description: {
      story:
        'A click anywhere on a row opens its link, and links, buttons and inputs in the row keep their own click and tab stop (second row). Use `href` on `Tr` to put the content of the first cell, or of the cell at `linkCell`, in the row link. That cell must be a `Td`. Use `linkAs` to render a router link, for example `linkAs={NextLink}`, and `linkProps` for its other props. The `linkAs` component must pass its props and ref to its `a`, and must be defined outside render. A sticky header in a table with row links needs a `z-index` of 3 or more to stay above them. When the text of a row has a hover of its own, for example a tooltip, use `linkOverlay={false}` on `Tr` (third row): the link stays in its cell, and a click anywhere else on the row opens it. A middle click, or a click with Cmd, Ctrl or Shift, opens it in a new tab. Clicks on the controls of the row, and from a portal such as a row menu, do not open it.',
    },
  },
};

export const WithFooter: StoryFn<TableStoryArgs> = (args) => (
  <Table {...args}>
    <Thead>
      <Tr>
        <Th>Firstname</Th>
        <Th>Lastname</Th>
        <Th>Status</Th>
        <Th>Role</Th>
      </Tr>
    </Thead>
    <Tbody>
      <Tr>
        <Td>John</Td>
        <Td>Doe</Td>
        <Td>
          <Badge variant="green">Connected</Badge>
        </Td>
        <Td>Developer</Td>
      </Tr>
      <Tr>
        <Td>Johny</Td>
        <Td>Depp</Td>
        <Td>
          <Badge variant="orange">AFK</Badge>
        </Td>
        <Td>Actor</Td>
      </Tr>
      <Tr>
        <Td>Natalie</Td>
        <Td>Portman</Td>
        <Td>
          <Badge variant="green">Connected</Badge>
        </Td>
        <Td>Actor</Td>
      </Tr>
      <Tr>
        <Td>Luke</Td>
        <Td>Skywalker</Td>
        <Td>
          <Badge variant="red">Disconnected</Badge>
        </Td>
        <Td>Star wars</Td>
      </Tr>
    </Tbody>
    <Tfoot>
      <Tr>
        <Td colSpan={2}>Footer information</Td>
        <Td colSpan={2}>Footer information</Td>
      </Tr>
    </Tfoot>
  </Table>
);

export const WithCaption: StoryFn<TableStoryArgs> = (args) => {
  const id = 'described-heading';
  const title = 'Title not child of table';
  return (
    <Flex direction="column" gap={4}>
      <Table {...args}>
        <Caption size="10">Caption child of table</Caption>
        <Thead>
          <Tr>
            <Th>Firstname</Th>
            <Th>Lastname</Th>
            <Th>Status</Th>
            <Th>Role</Th>
          </Tr>
        </Thead>
        <Tbody>
          <Tr>
            <Td>John</Td>
            <Td>Doe</Td>
            <Td>
              <Badge variant="green">Connected</Badge>
            </Td>
            <Td>Developer</Td>
          </Tr>
          <Tr>
            <Td>Johny</Td>
            <Td>Depp</Td>
            <Td>
              <Badge variant="orange">AFK</Badge>
            </Td>
            <Td>Actor</Td>
          </Tr>
          <Tr>
            <Td>Natalie</Td>
            <Td>Portman</Td>
            <Td>
              <Badge variant="green">Connected</Badge>
            </Td>
            <Td>Actor</Td>
          </Tr>
          <Tr>
            <Td>Luke</Td>
            <Td>Skywalker</Td>
            <Td>
              <Badge variant="red">Disconnected</Badge>
            </Td>
            <Td>Star wars</Td>
          </Tr>
        </Tbody>
      </Table>
      <div>
        <H1>{title}</H1>
        <Table {...args}>
          <VisuallyHidden as={Caption}>{title}</VisuallyHidden>
          <Thead>
            <Tr>
              <Th>Firstname</Th>
              <Th>Lastname</Th>
              <Th>Status</Th>
              <Th>Role</Th>
            </Tr>
          </Thead>
          <Tbody>
            <Tr>
              <Td>John</Td>
              <Td>Doe</Td>
              <Td>
                <Badge variant="green">Connected</Badge>
              </Td>
              <Td>Developer</Td>
            </Tr>
            <Tr>
              <Td>Johny</Td>
              <Td>Depp</Td>
              <Td>
                <Badge variant="orange">AFK</Badge>
              </Td>
              <Td>Actor</Td>
            </Tr>
            <Tr>
              <Td>Natalie</Td>
              <Td>Portman</Td>
              <Td>
                <Badge variant="green">Connected</Badge>
              </Td>
              <Td>Actor</Td>
            </Tr>
            <Tr>
              <Td>Luke</Td>
              <Td>Skywalker</Td>
              <Td>
                <Badge variant="red">Disconnected</Badge>
              </Td>
              <Td>Star wars</Td>
            </Tr>
          </Tbody>
        </Table>
      </div>
      <div>
        <H1 id={id}>{title}</H1>
        <Table aria-describedby={id} {...args}>
          <Thead>
            <Tr>
              <Th>Firstname</Th>
              <Th>Lastname</Th>
              <Th>Status</Th>
              <Th>Role</Th>
            </Tr>
          </Thead>
          <Tbody>
            <Tr>
              <Td>John</Td>
              <Td>Doe</Td>
              <Td>
                <Badge variant="green">Connected</Badge>
              </Td>
              <Td>Developer</Td>
            </Tr>
            <Tr>
              <Td>Johny</Td>
              <Td>Depp</Td>
              <Td>
                <Badge variant="orange">AFK</Badge>
              </Td>
              <Td>Actor</Td>
            </Tr>
            <Tr>
              <Td>Natalie</Td>
              <Td>Portman</Td>
              <Td>
                <Badge variant="green">Connected</Badge>
              </Td>
              <Td>Actor</Td>
            </Tr>
            <Tr>
              <Td>Luke</Td>
              <Td>Skywalker</Td>
              <Td>
                <Badge variant="red">Disconnected</Badge>
              </Td>
              <Td>Star wars</Td>
            </Tr>
          </Tbody>
        </Table>
      </div>
    </Flex>
  );
};

export const Empty: StoryFn<TableStoryArgs> = (args) => (
  <Flex direction="column" gap={4}>
    <Table {...args}>
      <Thead />
      <Tbody />
      <Tfoot>
        <Tr>
          <Td colSpan={4}>Empty head and body</Td>
        </Tr>
      </Tfoot>
    </Table>
    <Table {...args}>
      <Tfoot>
        <Tr>
          <Td colSpan={4}>No head, no body</Td>
        </Tr>
      </Tfoot>
    </Table>
    <Table {...args}>
      <Tbody />
      <Tfoot>
        <Tr>
          <Td colSpan={4}>No head and empty body</Td>
        </Tr>
      </Tfoot>
    </Table>
    <Table {...args}>
      <Thead />
      <Tfoot>
        <Tr>
          <Td colSpan={4}>Empty head and no body</Td>
        </Tr>
      </Tfoot>
    </Table>
    <Table {...args}>
      <Tbody>
        <Tr>
          <Td>John</Td>
          <Td>Doe</Td>
          <Td>
            <Badge variant="green">Connected</Badge>
          </Td>
          <Td>Developer</Td>
        </Tr>
        <Tr>
          <Td>Johny</Td>
          <Td>Depp</Td>
          <Td>
            <Badge variant="orange">AFK</Badge>
          </Td>
          <Td>Actor</Td>
        </Tr>
        <Tr>
          <Td>Natalie</Td>
          <Td>Portman</Td>
          <Td>
            <Badge variant="green">Connected</Badge>
          </Td>
          <Td>Actor</Td>
        </Tr>
        <Tr>
          <Td>Luke</Td>
          <Td>Skywalker</Td>
          <Td>
            <Badge variant="red">Disconnected</Badge>
          </Td>
          <Td>Star wars</Td>
        </Tr>
      </Tbody>
      <Tfoot>
        <Tr>
          <Td colSpan={4}>No head and filled body</Td>
        </Tr>
      </Tfoot>
    </Table>
    <Table {...args}>
      <Thead />
      <Tbody>
        <Tr>
          <Td>John</Td>
          <Td>Doe</Td>
          <Td>
            <Badge variant="green">Connected</Badge>
          </Td>
          <Td>Developer</Td>
        </Tr>
        <Tr>
          <Td>Johny</Td>
          <Td>Depp</Td>
          <Td>
            <Badge variant="orange">AFK</Badge>
          </Td>
          <Td>Actor</Td>
        </Tr>
        <Tr>
          <Td>Natalie</Td>
          <Td>Portman</Td>
          <Td>
            <Badge variant="green">Connected</Badge>
          </Td>
          <Td>Actor</Td>
        </Tr>
        <Tr>
          <Td>Luke</Td>
          <Td>Skywalker</Td>
          <Td>
            <Badge variant="red">Disconnected</Badge>
          </Td>
          <Td>Star wars</Td>
        </Tr>
      </Tbody>
      <Tfoot>
        <Tr>
          <Td colSpan={4}>Empty head and filled body</Td>
        </Tr>
      </Tfoot>
    </Table>
    <Table {...args}>
      <Thead>
        <Tr>
          <Th>Firstname</Th>
          <Th>Lastname</Th>
          <Th>Status</Th>
          <Th>Role</Th>
        </Tr>
      </Thead>
      <Tfoot>
        <Tr>
          <Td colSpan={4}>Filled head and no body</Td>
        </Tr>
      </Tfoot>
    </Table>
    <Table {...args}>
      <Thead>
        <Tr>
          <Th>Firstname</Th>
          <Th>Lastname</Th>
          <Th>Status</Th>
          <Th>Role</Th>
        </Tr>
      </Thead>
      <Tbody />
      <Tfoot>
        <Tr>
          <Td colSpan={4}>Filled head and empty body</Td>
        </Tr>
      </Tfoot>
    </Table>
  </Flex>
);

export const CollapsibleRow: StoryFn<TableStoryArgs> = ({ interactive, ...args }) => {
  const [selectedRow, setSelectedRow] = useState(1);
  const makeSelectableRowProps = useCallback(
    (rowNum: number) => ({
      active: selectedRow === rowNum,
      onClick: () => setSelectedRow(rowNum),
    }),
    [selectedRow, setSelectedRow],
  );

  return (
    <Flex direction="column" gap={4}>
      <Table {...args}>
        <Thead>
          <Tr emptyFirstColumn tableHead>
            <Th>First name</Th>
            <Th>Last name</Th>
            <Th>Status</Th>
            <Th>Role</Th>
          </Tr>
        </Thead>
        <Tbody>
          <Tr emptyFirstColumn interactive={interactive} {...makeSelectableRowProps(1)}>
            <Td>John</Td>
            <Td>Doe</Td>
            <Td>
              <Badge variant="green">Connected</Badge>
            </Td>
            <Td subtle>Developer</Td>
          </Tr>
          <Tr
            interactive={interactive}
            collapsedContent={
              <Text>
                This is an additional description of this row above. It could be anything.
              </Text>
            }
            collapsedContentColSpan={5}
            {...makeSelectableRowProps(2)}
          >
            <Td>Johnny</Td>
            <Td>Depp</Td>
            <Td subtle>
              <Badge variant="orange">AFK</Badge>
            </Td>
            <Td subtle>Actor</Td>
          </Tr>
          <Tr
            collapsedContent={<AriaTableStory />}
            collapsedContentColSpan={5}
            interactive={interactive}
            {...makeSelectableRowProps(3)}
          >
            <Td>Natalie</Td>
            <Td>Portman</Td>
            <Td>
              <Badge variant="green">Connected</Badge>
            </Td>
            <Td subtle>Actor</Td>
          </Tr>
        </Tbody>
      </Table>
    </Flex>
  );
};

CollapsibleRow.args = {
  interactive: true,
  elevation: '1',
};

export const NestedCollapsibleRow: StoryFn<TableStoryArgs> = ({ interactive, ...args }) => {
  const [selectedRow, setSelectedRow] = useState(1);
  const makeSelectableRowProps = useCallback(
    (rowNum: number) => ({
      active: selectedRow === rowNum,
      onClick: () => setSelectedRow(rowNum),
    }),
    [selectedRow, setSelectedRow],
  );

  return (
    <Flex direction="column" gap={4}>
      <Table {...args}>
        <Thead>
          <Tr emptyFirstColumn tableHead>
            <Th>First name</Th>
            <Th>Last name</Th>
            <Th>Status</Th>
            <Th>Role</Th>
          </Tr>
        </Thead>
        <Tbody>
          <Tr
            interactive={interactive}
            collapsedContent={
              <Text>
                This is an additional description of this row above. It could be anything.
              </Text>
            }
            collapsedContentColSpan={5}
            {...makeSelectableRowProps(2)}
          >
            <Td>Johnny</Td>
            <Td>Depp</Td>
            <Td subtle>
              <Badge variant="orange">AFK</Badge>
            </Td>
            <Td subtle>Actor</Td>
          </Tr>
          <Tr
            collapsedContent={<Basic />}
            collapsedContentColSpan={5}
            interactive={interactive}
            {...makeSelectableRowProps(3)}
          >
            <Td>Natalie</Td>
            <Td>Portman</Td>
            <Td>
              <Badge variant="green">Connected</Badge>
            </Td>
            <Td subtle>Actor</Td>
          </Tr>
        </Tbody>
      </Table>
    </Flex>
  );
};

NestedCollapsibleRow.args = {
  interactive: true,
  elevation: '1',
};

const sortableRows = [
  { name: 'gpt-4o', provider: 'OpenAI', requests: 1240 },
  { name: 'claude-sonnet', provider: 'Anthropic', requests: 3180 },
  { name: 'mistral-large', provider: 'Mistral', requests: 410 },
  { name: 'gemini-pro', provider: 'Google', requests: 980 },
];
type SortableColumn = keyof (typeof sortableRows)[number];
const getSortableValue = (row: (typeof sortableRows)[number], key: SortableColumn) => row[key];

export const Sortable: StoryFn<typeof Table> = () => {
  const { key, direction, sortProps } = useTableSort<SortableColumn>({
    initialKey: 'requests',
    initialDirection: 'desc',
  });
  const sorted = useMemo(
    () => sortRows(sortableRows, getSortableValue, key, direction),
    [key, direction],
  );

  return (
    <Table>
      <Caption>Requests by model</Caption>
      <Thead>
        <Tr>
          <Th {...sortProps('name')}>Model</Th>
          <Th>Provider</Th>
          <Th {...sortProps('requests')} align="end">
            Requests
          </Th>
        </Tr>
      </Thead>
      <Tbody>
        {sorted.map((row) => (
          <Tr key={row.name}>
            <Td>{row.name}</Td>
            <Td subtle>{row.provider}</Td>
            <Td align="end">{row.requests}</Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
};

Sortable.parameters = {
  docs: {
    description: {
      story:
        'A header with `onSort` puts its content in a sort button, and `sort` shows the direction and sets `aria-sort`. `useTableSort` keeps the sorted column and direction and gives each header its `sort` and `onSort`: clicking the sorted column flips the direction, and clicking another column sorts it in `newColumnDirection` (`asc` by default). `initialKey` and `initialDirection` are only read on the first render: to reset the sort from outside, for example from URL params that load later, give the component that calls `useTableSort` a new React `key`. It does not sort the rows: here `sortRows` sorts them in the browser, with numbers in strings compared by value ("item2" before "item10") and case ignored. For data sorted by the API, send `key` and `direction` in the request and render the rows as they come.',
    },
  },
};

export default Component;
