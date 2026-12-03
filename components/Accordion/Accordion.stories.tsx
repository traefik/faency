import { BookmarkIcon, MagnifyingGlassIcon } from '@radix-ui/react-icons';
// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React, { useState } from 'react';

import { Badge } from '../Badge';
import { Box } from '../Box';
import { Button } from '../Button';
import { Dialog, DialogContent, DialogOverlay, DialogPortal, DialogTrigger } from '../Dialog';
import { Flex } from '../Flex';
import { Text } from '../Text';
import {
  AccordionContent,
  AccordionItem,
  AccordionRoot,
  AccordionRootProps,
  AccordionSize,
  AccordionTrigger,
} from '.';

type AccordionStoryArgs = AccordionRootProps & { size?: AccordionSize };

const SIZE_ARG_TYPE = {
  control: 'inline-radio',
  options: ['small', 'medium', 'large'],
};

const Component: Meta<typeof AccordionRoot> = {
  title: 'Components/Accordion',
  component: AccordionRoot,
  argTypes: {
    type: { control: 'inline-radio', options: ['single', 'multiple'] },
    collapsible: { control: 'boolean' },
  },
};

const Template: StoryFn<AccordionStoryArgs> = ({ size, ...args }) => (
  <Box css={{ width: 300 }}>
    <AccordionRoot {...(args as AccordionRootProps)}>
      <AccordionItem value="item-1">
        <AccordionTrigger size={size}>Item1 Trigger</AccordionTrigger>
        <AccordionContent size={size}>Item1 Content</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger size={size}>Item2 Trigger</AccordionTrigger>
        <AccordionContent size={size}>Item2 Content</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3">
        <AccordionTrigger size={size}>Item3 Trigger</AccordionTrigger>
        <AccordionContent size={size}>Item3 Content</AccordionContent>
      </AccordionItem>
    </AccordionRoot>
  </Box>
);

export const Single: StoryFn<AccordionStoryArgs> = Template.bind({});
Single.args = {
  type: 'single',
  size: 'small',
};
Single.argTypes = {
  size: SIZE_ARG_TYPE,
};

export const Large: StoryFn<AccordionStoryArgs> = Template.bind({});
Large.args = {
  type: 'single',
  size: 'large',
};

export const Collapsible: StoryFn<AccordionStoryArgs> = Template.bind({});
Collapsible.args = {
  type: 'single',
  collapsible: true,
};
Collapsible.argTypes = {
  size: SIZE_ARG_TYPE,
};

export const MultipleCollapsible: StoryFn<AccordionStoryArgs> = Template.bind({});
MultipleCollapsible.args = {
  type: 'multiple',
};
MultipleCollapsible.argTypes = {
  size: SIZE_ARG_TYPE,
};

export const DisabledAndCustomTrigger: StoryFn<typeof AccordionRoot> = (args) => (
  <Box css={{ width: 300 }}>
    <AccordionRoot {...args}>
      <AccordionItem value="item-1">
        <AccordionTrigger>Item1 Trigger</AccordionTrigger>
        <AccordionContent>Item1 Content</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger disabled noIcon>
          Disabled item
        </AccordionTrigger>
      </AccordionItem>
      <AccordionItem value="item-3">
        <AccordionTrigger customIcon={<BookmarkIcon />}>Custom Icon</AccordionTrigger>
        <AccordionContent>Item3 Content</AccordionContent>
      </AccordionItem>
    </AccordionRoot>
  </Box>
);
DisabledAndCustomTrigger.args = {
  type: 'multiple',
};

const ComplexItems = () => (
  <>
    <AccordionItem value="item-1">
      <AccordionTrigger>
        <Flex css={{ flexGrow: 1 }} align="center" justify="space-between">
          <Text>Title</Text>
          <Badge>Status</Badge>
          <Text>Metadata</Text>
        </Flex>
      </AccordionTrigger>
      <AccordionContent>
        <Flex gap={2}>
          <MagnifyingGlassIcon />
          <Text>More information</Text>
          <Text>Version</Text>
        </Flex>
      </AccordionContent>
    </AccordionItem>
    <AccordionItem value="item-2">
      <AccordionTrigger>Item2 Trigger</AccordionTrigger>
      <AccordionContent>Item2 Content</AccordionContent>
    </AccordionItem>
  </>
);

export const Complex: StoryFn<typeof AccordionRoot> = (args) => (
  <Box css={{ width: 300 }}>
    <AccordionRoot {...args}>
      <ComplexItems />
    </AccordionRoot>
  </Box>
);

Complex.args = {
  type: 'multiple',
};

export const InsideModal: StoryFn<typeof AccordionRoot> = (args) => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={(isOpen) => setOpen(isOpen)}>
      <DialogTrigger as={Button}>Open dialog</DialogTrigger>

      <Box>
        {[...Array(10)].map((_, i) => (
          <Text key={i} css={{ my: '$1' }}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
            exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure
            dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
            Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt
            mollit anim id est laborum.
          </Text>
        ))}
      </Box>

      <DialogPortal>
        <DialogOverlay />
        <DialogContent>
          <Box css={{ width: 300, mt: '$5' }}>
            <AccordionRoot {...args}>
              <ComplexItems />
            </AccordionRoot>
          </Box>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
};

InsideModal.args = {
  type: 'multiple',
};

export default Component;
