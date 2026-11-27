// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Text } from '../Text';
import { Box } from './Box';

const Component: Meta<typeof Box> = { title: 'Components/Box', component: Box };

export const Basic: StoryFn<typeof Box> = (args) => (
  <Box css={{ px: '$4', py: '$6', bc: '$deepBlue6', ta: 'center' }} {...args}>
    <Text as="p" size="4" css={{ lineHeight: '27px' }}>
      Traefik Labs develops the world's most popular cloud-native application networking software.
      It helps developers and operations teams of all sizes build, deploy and run modern
      microservices applications quickly and easily.
    </Text>
  </Box>
);

export default Component;
