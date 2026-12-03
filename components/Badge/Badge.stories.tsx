// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Flex } from '../Flex';
import { Badge, BADGE_COLORS } from '.';

const Component: Meta<typeof Badge> = {
  title: 'Components/Badge',
  component: Badge,
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'large'] },
    variant: { control: 'select', options: BADGE_COLORS },
    interactive: { control: 'boolean' },
    alphaBg: { control: 'boolean' },
    borderless: { control: 'boolean' },
  },
};

export const Colors: StoryFn<typeof Badge> = (args) => (
  <Flex css={{ gap: '$3' }}>
    <Badge {...args}>Default</Badge>
    {BADGE_COLORS.map((color) => (
      <Badge key={color} {...args} variant={color}>
        {color}
      </Badge>
    ))}
  </Flex>
);

Colors.args = {
  interactive: false,
  size: 'small',
  variant: 'gray',
  borderless: false,
};

export const AlphaBackground: StoryFn<typeof Badge> = Colors.bind({});

AlphaBackground.args = {
  alphaBg: true,
};

export const Small: StoryFn<typeof Badge> = (args) => <Badge {...args}>Small badge</Badge>;

Small.args = {
  interactive: false,
  size: 'small',
  variant: 'blue',
  borderless: false,
};

export const Large: StoryFn<typeof Badge> = (args) => <Badge {...args}>Large badge</Badge>;

Large.args = {
  interactive: false,
  size: 'large',
  variant: 'green',
  borderless: false,
};

export const Interactive: StoryFn<typeof Badge> = Colors.bind({});

Interactive.args = {
  interactive: true,
  size: 'small',
  variant: 'gray',
  borderless: false,
};

export const BadgeLink: StoryFn<typeof Badge> = (args) => (
  <Badge {...args} as="a" interactive href="https://traefik.io">
    Link
  </Badge>
);

export const Borderless: StoryFn<typeof Badge> = (args) => (
  <Badge {...args}>Borderless badge</Badge>
);

Borderless.args = {
  interactive: true,
  size: 'small',
  variant: 'neon',
  borderless: true,
};

export default Component;
