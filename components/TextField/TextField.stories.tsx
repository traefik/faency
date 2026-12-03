import {
  CheckCircledIcon,
  CopyIcon,
  InfoCircledIcon,
  MagnifyingGlassIcon,
} from '@radix-ui/react-icons';
// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React, { useCallback, useState } from 'react';

import ignoreArgType from '../../utils/ignoreArgType';
import { Flex } from '../Flex';
import { Label } from '../Label';
import { Popover, PopoverContent, PopoverTrigger } from '../Popover';
import { Text } from '../Text';
import { TextField, TextFieldLabelProps } from './TextField';

const Component: Meta<typeof TextField> = {
  title: 'Components/TextField',
  component: TextField,
  argTypes: {
    onClick: { action: 'clicked' },
    label: { control: 'text' },
    description: { control: 'text' },
    error: { control: 'text' },
    size: { options: ['small', 'medium', 'large'], control: 'inline-radio' },
    state: { options: ['invalid', undefined], control: 'inline-radio' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Use `label`, `description` and `error` to connect them to the control, so that screen readers read them on focus. See Field.',
      },
    },
  },
};

const Template: StoryFn<typeof TextField> = (args) => <TextField {...args} />;

export const Basic: StoryFn<typeof TextField> = ({ id, ...args }) => (
  <Flex direction="column" gap={2}>
    <TextField size="small" id={`${id}-small`} label="small" placeholder="placeholder" {...args} />
    <TextField id={`${id}-basic`} label="basic" placeholder="placeholder" {...args} />
    <TextField size="large" id={`${id}-large`} label="large" placeholder="placeholder" {...args} />
    <TextField
      state="invalid"
      id={`${id}-invalid`}
      label="invalid"
      placeholder="placeholder"
      {...args}
    />
    <TextField
      startAdornment={<MagnifyingGlassIcon />}
      id={`${id}-search`}
      label="search"
      placeholder="Search..."
      {...args}
    />
  </Flex>
);

Basic.args = {
  id: 'basic',
};
ignoreArgType('id', Basic);

export const PasswordType: StoryFn<typeof TextField> = Template.bind({});
PasswordType.args = { type: 'password', id: 'passwordtype', label: 'password' };
ignoreArgType('id', PasswordType);

export const WithDescriptionAndError: StoryFn<typeof TextField> = Template.bind({});
WithDescriptionAndError.args = {
  label: 'Username',
  description: 'Lowercase letters, digits and dashes only.',
  error: 'The username is required.',
  clearable: true,
  defaultValue: 'My Name',
};

export const Clearable: StoryFn<typeof TextField> = Basic.bind({});
Clearable.args = { id: 'clearable', clearable: true };
ignoreArgType('id', Clearable);

export const Disabled: StoryFn<typeof TextField> = Basic.bind({});
Disabled.args = { id: 'disabled', disabled: true };
ignoreArgType('id', Disabled);

export const ReadOnly: StoryFn<typeof TextField> = Basic.bind({});
ReadOnly.args = { id: 'readonly', readOnly: true };
ignoreArgType('id', ReadOnly);

export const ReadOnlyCopy: StoryFn<typeof TextField> = (args) => {
  const toCopy = 'Text to copy';
  const [copied, setCopied] = useState(false);

  const onCopy = useCallback(async () => {
    await navigator.clipboard.writeText(toCopy);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  }, [toCopy, setCopied]);

  return (
    <Flex direction="column" gap={2}>
      <TextField
        id={`readOnly-copy`}
        label="readOnly Copy"
        value={toCopy}
        readOnly
        endAdornment={
          copied ? (
            <CheckCircledIcon aria-label="Copied" />
          ) : (
            <CopyIcon aria-label="Copy" onClick={onCopy} style={{ cursor: 'pointer' }} />
          )
        }
        {...args}
      />
    </Flex>
  );
};

export const LabelComponent: StoryFn<typeof TextField> = ({ id, ...args }) => (
  <Flex direction="column" gap={2}>
    <TextField id={`${id}-basic`} {...args} />
    <TextField id={`${id}-invalid`} state="invalid" {...args} />
    <TextField id={`${id}-disabled`} value="disabled" disabled {...args} />
  </Flex>
);

const label = (props: TextFieldLabelProps) => (
  <Label {...props}>
    <Flex align="center">
      Field Label
      <Popover>
        <PopoverTrigger as={InfoCircledIcon} style={{ marginLeft: 8, cursor: 'pointer' }} />
        <PopoverContent css={{ p: '$3' }}>
          <Text as="p" css={{ color: 'currentColor' }}>
            More information
          </Text>
        </PopoverContent>
      </Popover>
    </Flex>
  </Label>
);

LabelComponent.args = {
  id: 'labelcomponent',
  label: label,
};
ignoreArgType('id', LabelComponent);

export default Component;
