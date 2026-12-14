// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Button } from '../Button/Button';
import { Flex } from '../Flex/Flex';
import { Toast, ToastAction, ToastDescription, ToastTitle, ToastVariant } from './Toast';
import { ToastProvider, ToastProviderProps, useToast } from './ToastProvider';

const VARIANTS: ToastVariant[] = ['gray', 'info', 'success', 'warning', 'error'];

const MESSAGES: Record<ToastVariant, { title: string; description: string }> = {
  gray: { title: 'Draft saved', description: 'You can come back to it later.' },
  info: { title: 'Sync in progress', description: 'Routes update in a few seconds.' },
  success: { title: 'Change request created', description: 'Reviewers have been notified.' },
  warning: { title: 'Certificate expires soon', description: 'Renew it before Friday.' },
  error: { title: 'Could not add to change set', description: 'Check your connection and retry.' },
};

const Component: Meta<typeof ToastProvider> = {
  title: 'Components/Toast',
  component: ToastProvider,
  argTypes: {
    position: {
      control: 'select',
      options: [
        'top-left',
        'top-center',
        'top-right',
        'bottom-left',
        'bottom-center',
        'bottom-right',
      ],
    },
    appearance: { control: 'inline-radio', options: ['outline', 'filled'] },
    duration: { control: 'number' },
  },
  args: {
    position: 'bottom-right',
    appearance: 'outline',
    duration: 5000,
  },
};

const Triggers = () => {
  const { toast, dismiss } = useToast();

  return (
    <Flex gap={2} wrap="wrap">
      {VARIANTS.map((variant) => (
        <Button
          key={variant}
          variant="secondary"
          onClick={() => toast({ variant, ...MESSAGES[variant] })}
        >
          {variant}
        </Button>
      ))}
      <Button
        variant="secondary"
        onClick={() =>
          toast({
            variant: 'success',
            title: 'Deletion added to the change set',
            action: { label: 'Undo', altText: 'Undo the deletion', onClick: () => {} },
          })
        }
      >
        with action
      </Button>
      <Button variant="red" ghost onClick={() => dismiss()}>
        dismiss all
      </Button>
    </Flex>
  );
};

export const Basic: StoryFn<ToastProviderProps> = (args) => (
  <ToastProvider {...args}>
    <Triggers />
  </ToastProvider>
);

export const Variants: StoryFn<ToastProviderProps> = (args) => (
  <ToastProvider {...args}>
    {VARIANTS.map((variant) => (
      <Toast key={variant} variant={variant} open duration={Infinity}>
        <ToastTitle>{MESSAGES[variant].title}</ToastTitle>
        <ToastDescription>{MESSAGES[variant].description}</ToastDescription>
      </Toast>
    ))}
  </ToastProvider>
);

export const Filled: StoryFn<ToastProviderProps> = (args) => (
  <ToastProvider {...args}>
    {VARIANTS.map((variant) => (
      <Toast key={variant} variant={variant} open duration={Infinity}>
        <ToastTitle>{MESSAGES[variant].title}</ToastTitle>
        <ToastDescription>{MESSAGES[variant].description}</ToastDescription>
        <ToastAction altText="Retry the request" onClick={() => {}}>
          Retry
        </ToastAction>
      </Toast>
    ))}
  </ToastProvider>
);

Filled.args = { appearance: 'filled' };

export const Composed: StoryFn<ToastProviderProps> = (args) => {
  const [open, setOpen] = React.useState(false);

  return (
    <ToastProvider {...args}>
      <Button onClick={() => setOpen(true)}>Delete route</Button>
      <Toast variant="warning" open={open} onOpenChange={setOpen}>
        <ToastTitle>Route deleted</ToastTitle>
        <ToastDescription>It stays in the change set until you submit.</ToastDescription>
        <ToastAction altText="Restore the deleted route" onClick={() => setOpen(false)}>
          Restore
        </ToastAction>
      </Toast>
    </ToastProvider>
  );
};

export default Component;
