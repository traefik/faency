// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Flex } from '../Flex';
import { H2 } from '../Heading';
import { Text } from '../Text';
import { Card, CardProps } from './Card';

const Component: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
};

const loremIpsum =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.';

const Template: StoryFn<typeof Card> = (args) => (
  <Card {...args}>
    <H2 css={{ mb: '$3' }}>Card</H2>
    <Text>{loremIpsum}</Text>
  </Card>
);

export const Basic: StoryFn<typeof Card> = Template.bind({});

Basic.args = {};

export const Ghost: StoryFn<typeof Card> = Template.bind({});

Ghost.args = {
  variant: 'ghost',
};

export const Active: StoryFn<typeof Card> = Template.bind({});

Active.args = {
  active: true,
};

export const Interactive: StoryFn<typeof Card> = Template.bind({});

Interactive.args = {
  interactive: true,
};

export const Inner: StoryFn<typeof Card> = (args) => (
  <Card>
    <H2 css={{ mb: '$3' }}>Wrapping Card</H2>
    <Template {...args} />
  </Card>
);

Inner.args = {
  variant: 'inner',
};

const ELEVATIONS: { title: string; elevation?: CardProps['elevation'] }[] = [
  { title: 'No Elevation', elevation: 0 },
  { title: 'Default Elevation' },
  { title: 'Elevation 2', elevation: 2 },
  { title: 'Elevation 3', elevation: 3 },
  { title: 'Elevation 4', elevation: 4 },
  { title: 'Elevation 5', elevation: 5 },
];

export const Elevation: StoryFn<typeof Card> = () => (
  <Flex css={{ gap: '$3' }}>
    {ELEVATIONS.map(({ title, elevation }) => (
      <Card key={title} elevation={elevation}>
        <H2 css={{ mb: '$3' }}>{title}</H2>
        <Text>{loremIpsum}</Text>
      </Card>
    ))}
  </Flex>
);

Elevation.args = {};

export default Component;
