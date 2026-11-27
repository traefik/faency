import { GearIcon } from '@radix-ui/react-icons';
// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Box } from '../Box';
import { Card } from '../Card';
import { Caption, Table } from '../Table';
import { VisuallyHidden } from './VisuallyHidden';

const Component: Meta<typeof VisuallyHidden> = {
  title: 'Components/VisuallyHidden',
  component: VisuallyHidden,
};

export const Basic: StoryFn<typeof VisuallyHidden> = (args) => (
  <Box css={{ c: '$hiContrast' }}>
    <VisuallyHidden {...args}>Hidden visually</VisuallyHidden>
  </Box>
);

export const HiddenButtonText: StoryFn<typeof VisuallyHidden> = (args) => (
  <Box
    as="button"
    css={{
      m: 0,
      p: 0,
      c: '$hiContrast',
      border: '1px dashed currentColor',
      display: 'flex',
      background: 'none',
    }}
  >
    <GearIcon />
    <VisuallyHidden {...args}>Settings</VisuallyHidden>
  </Box>
);

export const AsChild: StoryFn<typeof VisuallyHidden> = (args) => (
  <Box css={{ c: '$hiContrast' }}>
    <Card>
      <Table css={{ minHeight: 50, border: '1px dashed currentColor' }}>
        <VisuallyHidden as={Caption} {...args}>
          Hidden visually
        </VisuallyHidden>
      </Table>
    </Card>
    <Card>
      <Table css={{ minHeight: 50, border: '1px dashed currentColor' }}>
        <Caption>Not hidden visually</Caption>
      </Table>
    </Card>
  </Box>
);

export default Component;
