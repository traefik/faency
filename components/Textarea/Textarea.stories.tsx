import { CheckCircledIcon, CopyIcon, InfoCircledIcon } from '@radix-ui/react-icons';
// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React, { useCallback, useState } from 'react';

import ignoreArgType from '../../utils/ignoreArgType';
import { Box } from '../Box';
import { Flex } from '../Flex';
import { Textarea } from './Textarea';

const Component: Meta<typeof Textarea> = {
  title: 'Components/Textarea',
  component: Textarea,
  argTypes: {
    description: { control: 'text' },
    error: { control: 'text' },
    variant: { options: ['ghost', undefined], control: 'inline-radio' },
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

const Template: StoryFn<typeof Textarea> = (args) => (
  <Box>
    <Textarea {...args} />
  </Box>
);

export const Basic: StoryFn<typeof Textarea> = Template.bind({});
Basic.args = {
  id: 'basic-textarea',
  placeholder: 'Basic',
};
ignoreArgType('id', Basic);

export const RowsCols: StoryFn<typeof Textarea> = Template.bind({});
RowsCols.args = {
  id: 'rowscols-textarea',
  label: 'RowCols',
  cols: 64,
  rows: 16,
};
ignoreArgType('id', RowsCols);

export const Resize: StoryFn<typeof Textarea> = Template.bind({});
Resize.args = {
  id: 'resize-textarea',
  label: 'Resize',
  resize: 'both',
};
ignoreArgType('id', Resize);
Resize.argTypes = {
  resize: {
    control: 'inline-radio',
    options: ['both', 'vertical', 'horizontal', 'none'],
  },
};

export const Labelled: StoryFn<typeof Textarea> = Template.bind({});
Labelled.args = {
  id: 'labelled-textarea',
  label: 'Labelled',
};
ignoreArgType('id', Labelled);

export const Invalid: StoryFn<typeof Textarea> = Template.bind({});
Invalid.args = {
  id: 'invalid-textarea',
  label: 'Invalid',
  state: 'invalid',
};
ignoreArgType('id', Invalid);

export const WithDescriptionAndError: StoryFn<typeof Textarea> = Template.bind({});
WithDescriptionAndError.args = {
  label: 'Notes',
  description: 'Markdown is supported.',
  error: 'The notes are required.',
};

export const Disabled: StoryFn<typeof Textarea> = Template.bind({});
Disabled.args = {
  id: 'disabled-textarea',
  label: 'disabled',
  disabled: true,
  defaultValue: 'default value',
};
ignoreArgType('id', Disabled);

export const ReadOnly: StoryFn<typeof Textarea> = Template.bind({});
ReadOnly.args = { id: 'readonly-textarea', readOnly: true, defaultValue: 'default value' };
ignoreArgType('id', ReadOnly);

export const Ghost: StoryFn<typeof Textarea> = (args) => (
  <Flex direction="column" gap={2}>
    <Textarea id="ghost-textarea" label="Ghost textarea" {...args} />
    <Textarea
      id="ghost-invalid-textarea"
      label="Ghost invalid textarea"
      state="invalid"
      {...args}
    />
    <Textarea id="ghost-disabled-textarea" label="Ghost disabled textarea" disabled {...args} />
    <Textarea id="ghost-readonly-textarea" label="Ghost readonly textarea" readOnly {...args} />
  </Flex>
);
Ghost.args = { defaultValue: 'default value', variant: 'ghost', rows: 2 };

export const EndAdornment: StoryFn<typeof Textarea> = Template.bind({});
EndAdornment.args = {
  endAdornment: <InfoCircledIcon />,
};

export const ReadOnlyCopy: StoryFn<typeof Textarea> = (args) => {
  const toCopy = `Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut
  labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco
  laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in
  voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat
  non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.`;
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
      <Textarea
        id={`readOnly-copy`}
        label="readOnly Copy"
        rows={10}
        cols={40}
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

export default Component;
