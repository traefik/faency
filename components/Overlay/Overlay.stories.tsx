// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Box } from '../Box';
import { Text } from '../Text';
import { Overlay } from './Overlay';

const Component: Meta<typeof Overlay> = {
  title: 'Components/Overlay',
  component: Overlay,
};

export const Basic: StoryFn<typeof Overlay> = (args) => (
  <Box
    css={{
      position: 'relative',
      width: 240,
      height: 120,
      p: '$3',
      border: '1px dashed currentColor',
    }}
  >
    <Text>Content behind the overlay</Text>
    <Overlay {...args} css={{ position: 'absolute', inset: 0 }} />
  </Box>
);

export default Component;
