// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Flex } from '../Flex/Flex';
import { Text } from '../Text/Text';
import { Spinner } from './Spinner';

const Component: Meta<typeof Spinner> = {
  title: 'Components/Spinner',
  component: Spinner,
  parameters: {
    docs: {
      description: {
        component:
          'Shows that something is loading. It is a `status`, so screen readers announce `label` (default "Loading") when it appears. Pass `aria-hidden` when loading is already announced elsewhere. `color` takes a token or any CSS color and defaults to primary; `currentColor` matches the surrounding text. With reduced motion, it spins slower instead of stopping.',
      },
    },
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    color: { control: 'text' },
    label: { control: 'text' },
  },
};

export default Component;

export const Basic: StoryFn<typeof Spinner> = (args) => <Spinner {...args} />;

Basic.args = {
  size: 'medium',
  label: 'Loading',
};

export const Sizes: StoryFn<typeof Spinner> = () => (
  <Flex gap={4} align="center">
    <Spinner size="small" />
    <Spinner />
    <Spinner size="large" />
  </Flex>
);

export const Colors: StoryFn<typeof Spinner> = () => (
  <Flex gap={4} align="center">
    <Spinner />
    <Spinner color="$hiContrast" />
    <Spinner color="$gray11" />
    <Spinner color="$toneSuccessSolid" />
    <Spinner color="$toneDangerSolid" />
    <Spinner color="#8b5cf6" />
  </Flex>
);

Colors.parameters = {
  docs: {
    description: {
      story:
        '`color` takes a color token (palette like `$gray11`, or semantic tokens like `$toneSuccessSolid`) or any CSS color.',
    },
  },
};

export const InlineWithText: StoryFn<typeof Spinner> = () => (
  <Flex gap={2} align="center" css={{ c: '$gray11' }}>
    <Spinner size="small" color="currentColor" aria-hidden />
    <Text variant="subtle">Loading more results…</Text>
  </Flex>
);

InlineWithText.parameters = {
  docs: {
    description: {
      story: 'The text already says it is loading, so the spinner is `aria-hidden`.',
    },
  },
};
