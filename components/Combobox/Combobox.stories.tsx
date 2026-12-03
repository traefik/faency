// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Flex } from '../Flex/Flex';
import { Label } from '../Label/Label';
import { Combobox, ComboboxProps } from './Combobox';

const SERVICES = [
  'whoami',
  'api-gateway',
  'auth-service',
  'billing',
  'catalog',
  'checkout',
  'inventory',
  'notifications',
  'orders',
  'payments',
  'search',
  'users',
];

const Component: Meta<typeof Combobox> = {
  title: 'Components/Combobox',
  component: Combobox,
  parameters: {
    docs: {
      description: {
        component:
          'A text input that suggests known values as you type. Any text is accepted, so use it when the value may name something not in the list. Use Select when the value must be one of the options, with `searchable` to filter them as you type.',
      },
    },
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    state: { control: 'inline-radio', options: [undefined, 'invalid'] },
    openOnFocus: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    size: 'medium',
    openOnFocus: true,
    disabled: false,
  },
};

export const Basic: StoryFn<ComboboxProps> = (args) => {
  const [value, setValue] = React.useState('');

  return (
    <Flex direction="column" gap={1} css={{ maxWidth: 320 }}>
      <Label htmlFor="service">Service</Label>
      <Combobox
        {...args}
        id="service"
        value={value}
        onValueChange={setValue}
        suggestions={SERVICES}
        placeholder="my-service"
      />
    </Flex>
  );
};

export const EmptyText: StoryFn<ComboboxProps> = (args) => (
  <Flex direction="column" gap={1} css={{ maxWidth: 320 }}>
    <Label htmlFor="empty-service">Service</Label>
    <Combobox
      {...args}
      id="empty-service"
      suggestions={[]}
      emptyText="No service in namespace default"
      placeholder="my-service"
    />
  </Flex>
);

export const NameAndPort: StoryFn<ComboboxProps> = (args) => (
  <Flex gap={2} css={{ maxWidth: 420 }}>
    <Combobox
      {...args}
      aria-label="Service name"
      suggestions={SERVICES}
      placeholder="Name"
      css={{ flex: 1, minWidth: 0 }}
    />
    <Combobox
      {...args}
      aria-label="Service port"
      suggestions={['80', 'http', '443', 'https']}
      placeholder="Port"
      css={{ flex: '0 0 110px' }}
    />
  </Flex>
);

export default Component;
