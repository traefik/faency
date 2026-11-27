// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Badge } from '../Badge/Badge';
import { Flex } from '../Flex/Flex';
import { SegmentedControl, SegmentedControlItem, SegmentedControlProps } from './SegmentedControl';

const Component: Meta<typeof SegmentedControl> = {
  title: 'Components/SegmentedControl',
  component: SegmentedControl,
  parameters: {
    docs: {
      description: {
        component:
          'Pick exactly one of a few options, all visible at once. Arrow keys move and select, and `name` submits the value with a form. Use ButtonSwitch for a compact on/off style switch or to pick several options.',
      },
    },
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    fullWidth: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    size: 'medium',
    fullWidth: false,
    disabled: false,
  },
};

export const Basic: StoryFn<SegmentedControlProps> = (args) => {
  const [value, setValue] = React.useState('7d');

  return (
    <SegmentedControl {...args} aria-label="Time range" value={value} onValueChange={setValue}>
      <SegmentedControlItem value="24h">Last 24h</SegmentedControlItem>
      <SegmentedControlItem value="7d">Last 7 days</SegmentedControlItem>
      <SegmentedControlItem value="30d">Last 30 days</SegmentedControlItem>
    </SegmentedControl>
  );
};

export const Sizes: StoryFn<SegmentedControlProps> = (args) => (
  <Flex direction="column" gap={3} align="start">
    {(['small', 'medium', 'large'] as const).map((size) => (
      <SegmentedControl
        key={size}
        {...args}
        size={size}
        aria-label={`Sort, ${size}`}
        defaultValue="requests"
      >
        <SegmentedControlItem value="requests">Requests</SegmentedControlItem>
        <SegmentedControlItem value="errors">Errors</SegmentedControlItem>
        <SegmentedControlItem value="latency">Latency</SegmentedControlItem>
      </SegmentedControl>
    ))}
  </Flex>
);

export const WithCount: StoryFn<SegmentedControlProps> = (args) => (
  <SegmentedControl {...args} aria-label="Filter" defaultValue="all">
    <SegmentedControlItem value="all">
      All <Badge>24</Badge>
    </SegmentedControlItem>
    <SegmentedControlItem value="errors">
      Errors <Badge variant="red">3</Badge>
    </SegmentedControlItem>
    <SegmentedControlItem value="warnings">
      Warnings <Badge variant="orange">5</Badge>
    </SegmentedControlItem>
  </SegmentedControl>
);

export const DisabledItem: StoryFn<SegmentedControlProps> = (args) => (
  <SegmentedControl {...args} aria-label="Environment" defaultValue="staging">
    <SegmentedControlItem value="dev">Dev</SegmentedControlItem>
    <SegmentedControlItem value="staging">Staging</SegmentedControlItem>
    <SegmentedControlItem value="production" disabled>
      Production
    </SegmentedControlItem>
  </SegmentedControl>
);

export default Component;
