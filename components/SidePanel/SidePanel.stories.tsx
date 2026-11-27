// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React, { useState } from 'react';

import { Box } from '../Box';
import { Button } from '../Button';
import { Dialog, DialogContent, DialogOverlay, DialogPortal } from '../Dialog';
import { Text } from '../Text';
import { SidePanel } from './SidePanel';

const Component: Meta<typeof SidePanel> = {
  title: 'Components/SidePanel',
  component: SidePanel,
  argTypes: {
    side: {
      options: ['right', 'left', 'top', 'bottom'],
      control: { type: 'radio' },
    },
  },
};

const LOREM =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.';

const Content = ({ onClickBtn, ctaLabel }: { onClickBtn?: () => void; ctaLabel?: string }) => {
  const [count, setCount] = useState(1);

  return (
    <>
      <Text size={2} as="h3" css={{ mb: '$3' }}>
        Hello, World!
      </Text>
      {[...Array(count)].map((_, i) => (
        <Text key={i} as="p" css={{ mb: '$1' }}>
          {LOREM}
        </Text>
      ))}
      <Button
        css={{ mt: '$3' }}
        onClick={() => (onClickBtn ? onClickBtn() : setCount((c) => c + 1))}
      >
        {ctaLabel || 'Do some actions'}
      </Button>
    </>
  );
};

const PageContent = ({ onOpen }: { onOpen: () => void }) => (
  <Box>
    <Button onClick={onOpen}>Open side panel</Button>
    <Box css={{ mt: '$4' }}>
      {[...Array(10)].map((_, i) => (
        <Text key={i} as="p" css={{ my: '$1' }}>
          {LOREM}
        </Text>
      ))}
    </Box>
  </Box>
);

export const Basic: StoryFn<typeof SidePanel> = (args) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <PageContent onOpen={() => setOpen(true)} />

      <SidePanel
        {...args}
        description="Lorem ipsum dolor sit amet"
        open={open}
        onOpenChange={setOpen}
      >
        <Content />
      </SidePanel>
    </>
  );
};

Basic.args = {
  noOverlay: false,
  side: 'right',
  noCloseIcon: false,
};

export const CombinedWithModal: StoryFn<typeof SidePanel> = (args) => {
  const [open, setOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogPortal>
          <DialogOverlay />
          <DialogContent>
            <Text css={{ m: '$2', mt: '$4' }}>This is a modal from the side panel</Text>
          </DialogContent>
        </DialogPortal>
      </Dialog>

      <SidePanel {...args} open={open} onOpenChange={setOpen}>
        <Content ctaLabel="Open modal" onClickBtn={() => setIsModalOpen(true)} />
      </SidePanel>

      <PageContent onOpen={() => setOpen(true)} />
    </>
  );
};

CombinedWithModal.args = {
  noOverlay: true,
  side: 'right',
  noCloseIcon: true,
};

export default Component;
