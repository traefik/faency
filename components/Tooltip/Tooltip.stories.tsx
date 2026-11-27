import { CrossCircledIcon, ExclamationTriangleIcon } from '@radix-ui/react-icons';
// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Bubble as BubbleComponent } from '../Bubble';
import { Container } from '../Container';
import { Flex } from '../Flex';
import { Text } from '../Text';
import { Tooltip } from './Tooltip';

const Component: Meta<typeof Tooltip> = {
  title: 'Components/Tooltip',
  component: Tooltip,
  argTypes: {
    multiline: { control: 'boolean' },
  },
};

const Template: StoryFn<typeof Tooltip> = (args) => (
  <Container>
    <Tooltip {...args}>
      <Text css={{ display: 'inline-block' }}>Tooltip label</Text>
    </Tooltip>
  </Container>
);

export const Basic: StoryFn<typeof Tooltip> = Template.bind({});

Basic.args = {
  content: 'This is some tooltip text',
};

export const MultiLine: StoryFn<typeof Tooltip> = Template.bind({});

MultiLine.args = {
  multiline: true,
  content:
    'This is some tooltip text. This box shows the max amount of text to display. If more room is needed, use a modal instead.',
};

export const NodeContent: StoryFn<typeof Tooltip> = Template.bind({});

const WarningOption = (
  <Flex align="center" gap={2}>
    <ExclamationTriangleIcon />
    <Text css={{ color: 'currentColor' }}>Warning message</Text>
  </Flex>
);
const DisabledOption = (
  <Flex align="center" gap={2}>
    <CrossCircledIcon />
    <Text css={{ color: 'currentColor' }}>Disabled message</Text>
  </Flex>
);
const HeadingOption = (
  <Flex align="center" gap={2}>
    <Text css={{ fontWeight: 700, color: 'currentColor' }}>Heading</Text>
    <Text css={{ color: 'currentColor' }}>Content</Text>
  </Flex>
);

NodeContent.args = {
  content: WarningOption,
};

NodeContent.argTypes = {
  content: {
    options: ['Warning', 'Disabled', 'Heading'],
    mapping: {
      Warning: WarningOption,
      Disabled: DisabledOption,
      Heading: HeadingOption,
    },
  },
};

export const Bubble: StoryFn<typeof Tooltip> = (args) => (
  <Tooltip {...args} content={<Text css={{ color: 'black' }}>This is a green bubble</Text>}>
    <BubbleComponent variant="green" size="large" />
  </Tooltip>
);

export default Component;
