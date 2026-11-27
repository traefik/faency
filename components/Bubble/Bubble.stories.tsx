// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Flex } from '../Flex';
import { Bubble } from './Bubble';

const Component: Meta<typeof Bubble> = {
  title: 'Components/Bubble',
  component: Bubble,
};

export const Colors: StoryFn<typeof Bubble> = (args) => (
  <Flex gap={3}>
    <Bubble {...args} variant="red" />
    <Bubble {...args} variant="green" />
    <Bubble {...args} variant="orange" />
    <Bubble {...args} variant="blue" />
    <Bubble {...args} variant="yellow" />
    <Bubble {...args} variant="purple" />
    <Bubble {...args} variant="gray" />
  </Flex>
);

Colors.args = {
  size: 'small',
  noAnimation: false,
};

Colors.argTypes = {
  size: {
    control: 'inline-radio',
    options: ['x-small', 'small', 'medium', 'large', 'x-large'],
  },
  variant: {
    control: false,
  },
};

export const Sizes: StoryFn<typeof Bubble> = (args) => (
  <Flex gap={3} align="center">
    <Bubble {...args} size="x-small" />
    <Bubble {...args} size="small" />
    <Bubble {...args} size="medium" />
    <Bubble {...args} size="large" />
    <Bubble {...args} size="x-large" />
  </Flex>
);

Sizes.args = {
  variant: 'purple',
  noAnimation: false,
};

Sizes.argTypes = {
  size: {
    control: false,
  },
  variant: {
    control: 'select',
    options: ['red', 'green', 'orange', 'blue', 'yellow', 'purple', 'gray'],
  },
};

export default Component;
