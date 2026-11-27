// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Flex } from '../Flex';
import { Text } from '../Text';
import { Elevation } from './Elevation';

const Component: Meta<typeof Elevation> = {
  title: 'Components/Elevation',
  component: Elevation,
};

const VARIANTS = [0, 1, 2, 3, 4, 5] as const;

export const Basic: StoryFn<typeof Elevation> = () => (
  <Flex gap={3}>
    {VARIANTS.map((variant) => (
      <Elevation key={variant} variant={variant}>
        <Flex
          justify="center"
          align="center"
          css={{ width: '100px', height: '100px', bc: '$cardBackground' }}
        >
          <Text>Hello world</Text>
        </Flex>
      </Elevation>
    ))}
  </Flex>
);

Basic.args = {};

Basic.argTypes = {
  variant: {
    control: 'inline-radio',
    options: [0, 1, 2, 3, 4, 5],
  },
};

export default Component;
