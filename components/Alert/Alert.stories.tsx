// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { H2 } from '../Heading';
import { Text } from '../Text';
import { Alert } from './Alert';

const Component: Meta<typeof Alert> = {
  title: 'Components/Alert',
  component: Alert,
};

export const Variants: StoryFn<typeof Alert> = (args) => (
  <Alert {...args}>
    <H2 css={{ mb: '$3' }}>Alert</H2>
    <Text css={{ mb: '$3' }}>
      Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut
      labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco
      laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in
      voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat
      non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
    </Text>
  </Alert>
);

Variants.args = {
  variant: 'info',
};

Variants.argTypes = {
  variant: {
    control: 'inline-radio',
    options: ['gray', 'info', 'success', 'warning', 'error'],
  },
  elevation: {
    control: 'inline-radio',
    options: [0, 1, 2, 3, 4, 5],
  },
  interactive: {
    control: 'boolean',
  },
};

export default Component;
