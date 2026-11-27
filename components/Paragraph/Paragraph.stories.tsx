// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Box } from '../Box';
import { Flex } from '../Flex';
import { H3 } from '../Heading';
import { Paragraph } from './Paragraph';

const Component: Meta<typeof Paragraph> = {
  title: 'Components/Paragraph',
  component: Paragraph,
};

export default Component;

const sampleText =
  'The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet and is commonly used for testing typography.';

const Template: StoryFn<typeof Paragraph> = (args) => <Paragraph {...args}>{sampleText}</Paragraph>;

export const Basic: StoryFn<typeof Paragraph> = Template.bind({});

Basic.args = {
  size: '1',
};

export const AllSizes: StoryFn = () => (
  <Flex direction="column" gap={4}>
    <Box>
      <H3 css={{ marginBottom: '$2' }}>Size 1</H3>
      <Paragraph size="1">{sampleText}</Paragraph>
    </Box>
    <Box>
      <H3 css={{ marginBottom: '$2' }}>Size 2</H3>
      <Paragraph size="2">{sampleText}</Paragraph>
    </Box>
  </Flex>
);

export const LongContent: StoryFn = () => (
  <Flex direction="column" gap={4}>
    <Paragraph size="1">
      Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut
      labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco
      laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in
      voluptate velit esse cillum dolore eu fugiat nulla pariatur.
    </Paragraph>
    <Paragraph size="2">
      Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim
      id est laborum. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium
      doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi
      architecto beatae vitae dicta sunt explicabo.
    </Paragraph>
  </Flex>
);

export const AsCustomElement: StoryFn = () => (
  <Box>
    <H3 css={{ marginBottom: '$2' }}>As div</H3>
    <Paragraph as="div" size="1">
      This paragraph is rendered as a div element.
    </Paragraph>
  </Box>
);
