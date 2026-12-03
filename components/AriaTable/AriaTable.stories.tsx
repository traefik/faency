// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React, { useCallback, useMemo, useState } from 'react';

import { Badge } from '../Badge';
import { Button } from '../Button';
import { Flex } from '../Flex';
import { Image } from '../Image';
import { Link } from '../Link';
import { sortRows, useTableSort } from '../Table/useTableSort';
import { Text } from '../Text';
import { Tooltip } from '../Tooltip';
import {
  AriaCaption,
  AriaTable,
  AriaTbody,
  AriaTd,
  AriaTfoot,
  AriaTh,
  AriaThead,
  AriaTr,
} from './AriaTable';

const Component: Meta<typeof AriaTable> = {
  title: 'Components/AriaTable',
  component: AriaTable,
};

export const Basic: StoryFn<any> = ({ transform, ...args }) => (
  <AriaTable aria-label="People" aria-describedby="basic-table-caption" {...args}>
    <AriaCaption id="basic-table-caption" size="10">
      People with some information
    </AriaCaption>
    <AriaThead>
      <AriaTr>
        <AriaTh transform={transform}>first name</AriaTh>
        <AriaTh transform={transform}>last name</AriaTh>
        <AriaTh transform={transform}>Status</AriaTh>
        <AriaTh transform={transform}>Role</AriaTh>
      </AriaTr>
    </AriaThead>
    <AriaTbody>
      <AriaTr>
        <AriaTd>John</AriaTd>
        <AriaTd>Doe</AriaTd>
        <AriaTd>
          <Badge variant="green">Connected</Badge>
        </AriaTd>
        <AriaTd>Developer</AriaTd>
      </AriaTr>
      <AriaTr>
        <AriaTd>Johny</AriaTd>
        <AriaTd>Depp</AriaTd>
        <AriaTd>
          <Badge variant="orange">AFK</Badge>
        </AriaTd>
        <AriaTd>Actor</AriaTd>
      </AriaTr>
      <AriaTr>
        <AriaTd>Natalie</AriaTd>
        <AriaTd>Portman</AriaTd>
        <AriaTd>
          <Badge variant="green">Connected</Badge>
        </AriaTd>
        <AriaTd>Actor</AriaTd>
      </AriaTr>
      <AriaTr>
        <AriaTd>Luke</AriaTd>
        <AriaTd>Skywalker</AriaTd>
        <AriaTd>
          <Badge variant="red">Disconnected</Badge>
        </AriaTd>
        <AriaTd>Star wars</AriaTd>
      </AriaTr>
    </AriaTbody>
    <AriaTfoot>
      <AriaTr>
        <AriaTd fullColSpan aria-colspan={4} css={{ textAlign: 'center' }}>
          <Button
            ghost
            variant="secondary"
            css={{ fontSize: '$1', height: '$5', boxShadow: 'none' }}
          >
            Load more...
          </Button>
        </AriaTd>
      </AriaTr>
    </AriaTfoot>
  </AriaTable>
);

Basic.args = {
  transform: 'capitalize',
  elevation: 1,
};
Basic.argTypes = {
  elevation: {
    control: 'inline-radio',
    options: [0, 1, 2, 3, 4, 5],
  },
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

export const Alignment: StoryFn<any> = (args) => (
  <AriaTable>
    <AriaThead>
      <AriaTr>
        <AriaTh {...args}>Firstname</AriaTh>
        <AriaTh {...args}>Lastname</AriaTh>
        <AriaTh {...args}>Status</AriaTh>
        <AriaTh {...args}>Role</AriaTh>
      </AriaTr>
    </AriaThead>
    <AriaTbody>
      <AriaTr>
        <AriaTd {...args}>John</AriaTd>
        <AriaTd {...args}>Doe</AriaTd>
        <AriaTd {...args}>
          <Badge variant="green">Connected</Badge>
        </AriaTd>
        <AriaTd {...args}>Developer</AriaTd>
      </AriaTr>
      <AriaTr>
        <AriaTd {...args}>Johny</AriaTd>
        <AriaTd {...args}>Depp</AriaTd>
        <AriaTd {...args}>
          <Badge variant="orange">AFK</Badge>
        </AriaTd>
        <AriaTd {...args}>Actor</AriaTd>
      </AriaTr>
      <AriaTr>
        <AriaTd {...args}>Natalie</AriaTd>
        <AriaTd {...args}>Portman</AriaTd>
        <AriaTd {...args}>
          <Badge variant="green">Connected</Badge>
        </AriaTd>
        <AriaTd {...args}>Actor</AriaTd>
      </AriaTr>
      <AriaTr>
        <AriaTd {...args}>Luke</AriaTd>
        <AriaTd {...args}>Skywalker</AriaTd>
        <AriaTd {...args}>
          <Badge variant="red">Disconnected</Badge>
        </AriaTd>
        <AriaTd {...args}>Star wars</AriaTd>
      </AriaTr>
    </AriaTbody>
  </AriaTable>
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

export const Interactive: StoryFn<any> = (args) => {
  const [selectedRow, setSelectedRow] = useState(3);
  const makeSelectableRowProps = useCallback(
    (rowNum: number) => ({
      active: selectedRow === rowNum,
      onClick: () => setSelectedRow(rowNum),
    }),
    [selectedRow, setSelectedRow],
  );

  return (
    <AriaTable>
      <AriaThead>
        <AriaTr>
          <AriaTh>Firstname</AriaTh>
          <AriaTh>Lastname</AriaTh>
          <AriaTh>Status</AriaTh>
          <AriaTh>Role</AriaTh>
        </AriaTr>
      </AriaThead>
      <AriaTbody>
        <AriaTr {...args} {...makeSelectableRowProps(1)}>
          <AriaTd>John</AriaTd>
          <AriaTd>Doe</AriaTd>
          <AriaTd>
            <Badge variant="green">Connected</Badge>
          </AriaTd>
          <AriaTd>Developer</AriaTd>
        </AriaTr>
        <AriaTr {...args} {...makeSelectableRowProps(2)}>
          <AriaTd>Johny</AriaTd>
          <AriaTd>Depp</AriaTd>
          <AriaTd>
            <Badge variant="orange">AFK</Badge>
          </AriaTd>
          <AriaTd>Actor</AriaTd>
        </AriaTr>
        <AriaTr {...args} {...makeSelectableRowProps(3)}>
          <AriaTd>Natalie</AriaTd>
          <AriaTd>Portman</AriaTd>
          <AriaTd>
            <Badge variant="green">Connected</Badge>
          </AriaTd>
          <AriaTd>Actor</AriaTd>
        </AriaTr>
        <AriaTr {...args} {...makeSelectableRowProps(4)}>
          <AriaTd>Luke</AriaTd>
          <AriaTd>Skywalker</AriaTd>
          <AriaTd>
            <Badge variant="red">Disconnected</Badge>
          </AriaTd>
          <AriaTd>Star Wars</AriaTd>
        </AriaTr>
      </AriaTbody>
    </AriaTable>
  );
};

Interactive.args = {
  interactive: true,
};

export const Links: StoryFn<any> = (args) => (
  <AriaTable hasCollapsibleChildren aria-label="Subscriptions" {...args}>
    <AriaThead>
      <AriaTr emptyFirstColumn tableHead>
        <AriaTh>Application</AriaTh>
        <AriaTh>Subscription</AriaTh>
        <AriaTh>Status</AriaTh>
        <AriaTh>Actions</AriaTh>
      </AriaTr>
    </AriaThead>
    <AriaTbody>
      <AriaTr
        href="#sub-41"
        linkCell={1}
        collapsedContent={<Text>Additional description for this row.</Text>}
      >
        <AriaTd>
          <Link href="#app-1">app-1</Link>
        </AriaTd>
        <AriaTd>sub-41</AriaTd>
        <AriaTd>
          <Badge variant="green">Active</Badge>
        </AriaTd>
        <AriaTd />
      </AriaTr>
      <AriaTr emptyFirstColumn href="#sub-42" linkCell={1}>
        <AriaTd>
          <Link href="#app-2">app-2</Link>
        </AriaTd>
        <AriaTd>sub-42</AriaTd>
        <AriaTd>
          <Badge variant="orange">Pending</Badge>
        </AriaTd>
        <AriaTd>
          <Button size="small" variant="secondary">
            Approve
          </Button>
        </AriaTd>
      </AriaTr>
      <AriaTr emptyFirstColumn href="#sub-43" linkCell={1} linkOverlay={false}>
        <AriaTd>
          <Link href="#app-3">app-3</Link>
        </AriaTd>
        <AriaTd>sub-43</AriaTd>
        <AriaTd>
          <Tooltip content="Renewed on 2026-11-01">
            <Text>Renewed</Text>
          </Tooltip>
        </AriaTd>
        <AriaTd />
      </AriaTr>
    </AriaTbody>
  </AriaTable>
);
Links.parameters = {
  docs: {
    description: {
      story:
        'A click anywhere on a row opens its link, and links, buttons and inputs in the row keep their own click and tab stop (second row). Use `href` on `AriaTr` to put the content of the first cell, or of the cell at `linkCell`, in the row link. That cell must be an `AriaTd`. Use `linkAs` to render a router link, for example `linkAs={NextLink}`, and `linkProps` for its other props. The `linkAs` component must pass its props and ref to its `a`, and must be defined outside render. A sticky header in a table with row links needs a `z-index` of 3 or more to stay above them. When the text of a row has a hover of its own, for example a tooltip, use `linkOverlay={false}` on `AriaTr` (third row): the link stays in its cell, and a click anywhere else on the row opens it. A middle click, or a click with Cmd, Ctrl or Shift, opens it in a new tab. Clicks on the controls of the row, and from a portal such as a row menu, do not open it.',
    },
  },
};

export const Columns: StoryFn<any> = ({ transform, ...args }) => (
  <Flex direction="column" gap={4}>
    <AriaTable aria-label="People" aria-describedby="basic-table-caption" {...args}>
      <AriaCaption size="10" id="basic-table-caption">
        People with some information
      </AriaCaption>
      <AriaThead>
        <AriaTr>
          <AriaTh transform={transform}>first name</AriaTh>
          <AriaTh transform={transform}>last name</AriaTh>
          <AriaTh transform={transform}>Status</AriaTh>
          <AriaTh transform={transform}>Role</AriaTh>
        </AriaTr>
      </AriaThead>
      <AriaTbody>
        <AriaTr>
          <AriaTd>John</AriaTd>
          <AriaTd>Doe</AriaTd>
          <AriaTd>
            <Badge variant="green">Connected</Badge>
          </AriaTd>
          <AriaTd>Developer</AriaTd>
        </AriaTr>
        <AriaTr>
          <AriaTd>Johny</AriaTd>
          <AriaTd>Depp</AriaTd>
          <AriaTd>
            <Badge variant="orange">AFK</Badge>
          </AriaTd>
          <AriaTd>Actor</AriaTd>
        </AriaTr>
        <AriaTr>
          <AriaTd>Natalie</AriaTd>
          <AriaTd>Portman</AriaTd>
          <AriaTd>
            <Badge variant="green">Connected</Badge>
          </AriaTd>
          <AriaTd>Actor</AriaTd>
        </AriaTr>
        <AriaTr>
          <AriaTd>Luke</AriaTd>
          <AriaTd>Skywalker</AriaTd>
          <AriaTd>
            <Badge variant="red">Disconnected</Badge>
          </AriaTd>
          <AriaTd>Star wars</AriaTd>
        </AriaTr>
      </AriaTbody>
      <AriaTfoot>
        <AriaTr>
          <AriaTd fullColSpan aria-colspan={4} css={{ textAlign: 'center' }}>
            <Button
              ghost
              variant="secondary"
              css={{ fontSize: '$1', height: '$5', boxShadow: 'none' }}
            >
              Load more...
            </Button>
          </AriaTd>
        </AriaTr>
      </AriaTfoot>
    </AriaTable>
    <AriaTable aria-label="People" aria-describedby="basic-table-caption" {...args}>
      <AriaCaption size="10" id="basic-table-caption">
        People with some information
      </AriaCaption>
      <AriaThead>
        <AriaTr>
          <AriaTh transform={transform}>first name</AriaTh>
          <AriaTh transform={transform}>last name</AriaTh>
          <AriaTh transform={transform}>Status</AriaTh>
          <AriaTh transform={transform}>Role</AriaTh>
        </AriaTr>
      </AriaThead>
      <AriaTbody>
        <AriaTr>
          <AriaTd>John</AriaTd>
          <AriaTd>Doe</AriaTd>
          <AriaTd>
            <Badge variant="green">Connected</Badge>
          </AriaTd>
          <AriaTd>Developer</AriaTd>
        </AriaTr>
        <AriaTr>
          <AriaTd>Johny</AriaTd>
          <AriaTd>Depp</AriaTd>
          <AriaTd>
            <Badge variant="orange">AFK</Badge>
          </AriaTd>
          <AriaTd>Actor</AriaTd>
        </AriaTr>
        <AriaTr>
          <AriaTd>Natalie</AriaTd>
          <AriaTd>Portman</AriaTd>
          <AriaTd>
            <Badge variant="green">Connected</Badge>
          </AriaTd>
          <AriaTd>Actor</AriaTd>
        </AriaTr>
        <AriaTr>
          <AriaTd>Luke</AriaTd>
          <AriaTd>Skywalker</AriaTd>
          <AriaTd>
            <Badge variant="red">Disconnected</Badge>
          </AriaTd>
          <AriaTd>Star wars</AriaTd>
        </AriaTr>
      </AriaTbody>
      <AriaTfoot>
        <AriaTr>
          <AriaTd css={{ textAlign: 'left' }}>
            <Button
              ghost
              variant="secondary"
              css={{ fontSize: '$1', height: '$5', boxShadow: 'none' }}
            >
              One
            </Button>
          </AriaTd>
          <AriaTd css={{ textAlign: 'left' }}>
            <Button
              ghost
              variant="secondary"
              css={{ fontSize: '$1', height: '$5', boxShadow: 'none' }}
            >
              Two
            </Button>
          </AriaTd>
          <AriaTd css={{ textAlign: 'left' }}>
            <Button
              ghost
              variant="secondary"
              css={{ fontSize: '$1', height: '$5', boxShadow: 'none' }}
            >
              Three
            </Button>
          </AriaTd>
          <AriaTd css={{ textAlign: 'left' }}>
            <Button
              ghost
              variant="secondary"
              css={{ fontSize: '$1', height: '$5', boxShadow: 'none' }}
            >
              Four
            </Button>
          </AriaTd>
        </AriaTr>
      </AriaTfoot>
    </AriaTable>
    <AriaTable
      css={{ tableLayout: 'auto' }}
      aria-label="People"
      aria-describedby="basic-table-caption"
      {...args}
    >
      <AriaCaption size="10" id="basic-table-caption">
        People with some information
      </AriaCaption>
      <AriaThead>
        <AriaTr>
          <AriaTh transform={transform}>first name</AriaTh>
          <AriaTh transform={transform}>last name</AriaTh>
          <AriaTh transform={transform}>Status</AriaTh>
          <AriaTh transform={transform}>Role</AriaTh>
        </AriaTr>
      </AriaThead>
      <AriaTbody>
        <AriaTr>
          <AriaTd>John</AriaTd>
          <AriaTd>Doe</AriaTd>
          <AriaTd>
            <Badge variant="green">Connected</Badge>
          </AriaTd>
          <AriaTd>Developer</AriaTd>
        </AriaTr>
        <AriaTr>
          <AriaTd>Johny</AriaTd>
          <AriaTd>Depp</AriaTd>
          <AriaTd>
            <Badge variant="orange">AFK</Badge>
          </AriaTd>
          <AriaTd>Actor</AriaTd>
        </AriaTr>
        <AriaTr>
          <AriaTd>Natalie</AriaTd>
          <AriaTd>Portman</AriaTd>
          <AriaTd>
            <Badge variant="green">Connected</Badge>
          </AriaTd>
          <AriaTd>Actor</AriaTd>
        </AriaTr>
        <AriaTr>
          <AriaTd>Luke</AriaTd>
          <AriaTd>Skywalker</AriaTd>
          <AriaTd>
            <Badge variant="red">Disconnected</Badge>
          </AriaTd>
          <AriaTd>Star wars</AriaTd>
        </AriaTr>
      </AriaTbody>
      <AriaTfoot>
        <AriaTr>
          <AriaTd fullColSpan aria-colspan={4} css={{ textAlign: 'center' }}>
            <Button
              ghost
              variant="secondary"
              css={{ fontSize: '$1', height: '$5', boxShadow: 'none' }}
            >
              Load more...
            </Button>
          </AriaTd>
        </AriaTr>
      </AriaTfoot>
    </AriaTable>
  </Flex>
);

const FlexIssue = () => (
  <Flex align="center" justify="center">
    <Image src="https://picsum.photos/38/38" />
  </Flex>
);

export const VerticalAlignment: StoryFn<any> = () => (
  <AriaTable>
    <AriaThead>
      <AriaTr>
        <AriaTh>Flex issue column</AriaTh>
        <AriaTh>Column</AriaTh>
      </AriaTr>
    </AriaThead>
    <AriaTbody>
      <AriaTr>
        <AriaTd>
          <FlexIssue />
        </AriaTd>
        <AriaTd>
          <Flex align="center" justify="center">
            <Text>Cell</Text>
          </Flex>
        </AriaTd>
      </AriaTr>
    </AriaTbody>
  </AriaTable>
);

export const CollapsibleRow: StoryFn<any> = (args) => {
  const [selectedRow, setSelectedRow] = useState(3);
  const makeSelectableRowProps = useCallback(
    (rowNum: number) => ({
      active: selectedRow === rowNum,
      onClick: () => setSelectedRow(rowNum),
    }),
    [selectedRow, setSelectedRow],
  );

  return (
    <AriaTable hasCollapsibleChildren>
      <AriaThead>
        <AriaTr emptyFirstColumn tableHead>
          <AriaTh>Firstname</AriaTh>
          <AriaTh>Lastname</AriaTh>
          <AriaTh>Status</AriaTh>
          <AriaTh>Role</AriaTh>
        </AriaTr>
      </AriaThead>
      <AriaTbody>
        <AriaTr emptyFirstColumn {...makeSelectableRowProps(1)} {...args}>
          <AriaTd>John</AriaTd>
          <AriaTd>Doe</AriaTd>
          <AriaTd>
            <Badge variant="green">Connected</Badge>
          </AriaTd>
          <AriaTd>Developer</AriaTd>
        </AriaTr>
        <AriaTr
          collapsedContent={
            <Flex>
              <Text>Additional description.</Text>
            </Flex>
          }
          {...makeSelectableRowProps(2)}
          {...args}
        >
          <AriaTd>Johny</AriaTd>
          <AriaTd>Depp</AriaTd>
          <AriaTd>
            <Badge variant="orange">AFK</Badge>
          </AriaTd>
          <AriaTd>Actor</AriaTd>
        </AriaTr>
        <AriaTr collapsedContent={<VerticalAlignment />} {...args} {...makeSelectableRowProps(3)}>
          <AriaTd>Natalie</AriaTd>
          <AriaTd>Portman</AriaTd>
          <AriaTd>
            <Badge variant="green">Connected</Badge>
          </AriaTd>
          <AriaTd>Actor</AriaTd>
        </AriaTr>
      </AriaTbody>
    </AriaTable>
  );
};

CollapsibleRow.args = {
  interactive: true,
};

const sortableRows = [
  { name: 'gpt-4o', provider: 'OpenAI', requests: 1240 },
  { name: 'claude-sonnet', provider: 'Anthropic', requests: 3180 },
  { name: 'mistral-large', provider: 'Mistral', requests: 410 },
  { name: 'gemini-pro', provider: 'Google', requests: 980 },
];
type SortableColumn = keyof (typeof sortableRows)[number];
const getSortableValue = (row: (typeof sortableRows)[number], key: SortableColumn) => row[key];

export const Sortable: StoryFn<any> = () => {
  const { key, direction, sortProps } = useTableSort<SortableColumn>({
    initialKey: 'requests',
    initialDirection: 'desc',
  });
  const sorted = useMemo(
    () => sortRows(sortableRows, getSortableValue, key, direction),
    [key, direction],
  );

  return (
    <AriaTable aria-labelledby="sortable-caption">
      <AriaCaption id="sortable-caption">Requests by model</AriaCaption>
      <AriaThead>
        <AriaTr>
          <AriaTh {...sortProps('name')}>Model</AriaTh>
          <AriaTh>Provider</AriaTh>
          <AriaTh {...sortProps('requests')} align="end">
            Requests
          </AriaTh>
        </AriaTr>
      </AriaThead>
      <AriaTbody>
        {sorted.map((row) => (
          <AriaTr key={row.name}>
            <AriaTd>{row.name}</AriaTd>
            <AriaTd subtle>{row.provider}</AriaTd>
            <AriaTd align="end">{row.requests}</AriaTd>
          </AriaTr>
        ))}
      </AriaTbody>
    </AriaTable>
  );
};

Sortable.parameters = {
  docs: {
    description: {
      story:
        'A header with `onSort` puts its content in a sort button, and `sort` shows the direction and sets `aria-sort`. `useTableSort` keeps the sorted column and direction and gives each header its `sort` and `onSort`. It does not sort the rows: here `sortRows` sorts them in the browser. For data sorted by the API, send `key` and `direction` in the request and render the rows as they come. See the Table `Sortable` story for more.',
    },
  },
};

export default Component;
