// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React, { useState } from 'react';

import { Box } from '../Box';
import { Button } from '../Button';
import { Flex } from '../Flex';
import { Text } from '../Text';
import {
  Dialog,
  DialogClosePrimitive,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from './Dialog';

const Component: Meta<typeof Dialog> = {
  title: 'Components/Dialog',
  component: Dialog,
};

const LOREM =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

const LONG_LOREM =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.';

const Content: React.FC = () => {
  const [count, setCount] = useState(1);

  return (
    <>
      <Text size={2} as="h3" css={{ mb: '$3' }}>
        Hello, World!
      </Text>
      {[...Array(count)].map((_, i) => (
        <Text key={i} as="p" css={{ mb: '$1' }}>
          {LONG_LOREM}
        </Text>
      ))}
      <Button css={{ mt: '$3' }} onClick={() => setCount((c) => c + 1)}>
        Add more text
      </Button>
    </>
  );
};

const PageContent = () => (
  <Box>
    {[...Array(10)].map((_, i) => (
      <Text key={i} as="p" css={{ my: '$1' }}>
        {LONG_LOREM}
      </Text>
    ))}
  </Box>
);

export const Basic: StoryFn<typeof Dialog> = () => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger as={Button}>Open dialog</DialogTrigger>

      <PageContent />

      <DialogPortal>
        <DialogOverlay />
        <DialogContent>
          <Content />
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
};

export const NoCloseIcon: StoryFn<typeof Dialog> = () => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger as={Button}>Open dialog</DialogTrigger>

      <PageContent />

      <DialogPortal>
        <DialogOverlay />
        <DialogContent noCloseIcon>
          <Content />
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
};

export const TitleAndDescription: StoryFn<typeof Dialog> = () => (
  <Dialog>
    <DialogTrigger as={Button}>Open dialog</DialogTrigger>
    <DialogPortal>
      <DialogOverlay />
      <DialogContent>
        <Flex direction="column" gap={3}>
          <DialogTitle as={Text} size={2} weight="bold">
            Hello, World!
          </DialogTitle>
          <DialogDescription as={Text}>{LOREM}</DialogDescription>
          <DialogClosePrimitive as={Button} css={{ alignSelf: 'flex-end' }}>
            Done
          </DialogClosePrimitive>
        </Flex>
      </DialogContent>
    </DialogPortal>
  </Dialog>
);

export default Component;
