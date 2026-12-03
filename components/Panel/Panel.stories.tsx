// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { H2 } from '../Heading';
import { Text } from '../Text';
import { Panel } from './Panel';

const Component: Meta<typeof Panel> = {
  title: 'Components/Panel',
  component: Panel,
};

export const Basic: StoryFn<typeof Panel> = () => (
  <Panel css={{ padding: '$4', maxWidth: '400px' }}>
    <H2 css={{ mb: '$3' }}>Panel Title</H2>
    <Text>
      Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut
      labore et dolore magna aliqua.
    </Text>
  </Panel>
);

Basic.args = {};

export default Component;
