// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { FIELD_STORY_ARG_TYPES, FieldStoryArgs } from '../../utils/fieldStoryArgs';
import { Field } from '../Field';
import { Flex } from '../Flex';
import { Label } from '../Label';
import { Text } from '../Text';
import { Checkbox } from './Checkbox';

const Component: Meta<typeof Checkbox> = {
  title: 'Components/Checkbox',
  component: Checkbox,
  argTypes: {
    onCheckedChange: { action: 'checkedChange' },
    size: { control: 'inline-radio', options: ['medium', 'large'] },
  },
};

const Template: StoryFn<typeof Checkbox> = (args) => <Checkbox {...args} />;

export const Basic: StoryFn<typeof Checkbox> = Template.bind({});

Basic.args = {};

export const Size: StoryFn<typeof Checkbox> = Template.bind({});

Size.args = {
  size: 'large',
};

export const Disabled: StoryFn<typeof Checkbox> = Template.bind({});

Disabled.args = {
  disabled: true,
  checked: true,
  size: 'large',
};

export const WithField: StoryFn<React.ComponentProps<typeof Checkbox> & FieldStoryArgs> = ({
  label,
  description,
  error,
  ...args
}) => (
  <Field label={label} description={description} error={error} labelPosition="end">
    <Checkbox {...args} />
  </Field>
);
WithField.args = {
  label: 'Accept the terms',
  description: 'Use Field to give the checkbox a label, a description and an error.',
  error: 'You must accept the terms.',
};
WithField.argTypes = FIELD_STORY_ARG_TYPES;

const OPTIONS = ['Dashboard', 'Profile', 'Settings'];

export const SelectAll: StoryFn = () => {
  const id = React.useId();
  const [selected, setSelected] = React.useState<string[]>(['Dashboard']);
  const allChecked =
    selected.length === OPTIONS.length ? true : selected.length > 0 ? 'indeterminate' : false;

  return (
    <Flex direction="column" gap={2}>
      <Text variant="subtle" css={{ maxWidth: 420, mb: '$2' }}>
        &quot;Select all&quot; shows a dash while only some options are checked (the indeterminate
        state). Check or uncheck options to see it change.
      </Text>
      <Flex align="center" gap={2}>
        <Checkbox
          id={`${id}-all`}
          checked={allChecked}
          onCheckedChange={(checked) => setSelected(checked === true ? OPTIONS : [])}
        />
        <Label htmlFor={`${id}-all`}>Select all</Label>
      </Flex>
      {OPTIONS.map((option) => (
        <Flex key={option} align="center" gap={2} css={{ pl: '$5' }}>
          <Checkbox
            id={`${id}-${option}`}
            checked={selected.includes(option)}
            onCheckedChange={(checked) =>
              setSelected((current) =>
                checked === true ? [...current, option] : current.filter((o) => o !== option),
              )
            }
          />
          <Label htmlFor={`${id}-${option}`}>{option}</Label>
        </Flex>
      ))}
      <Flex align="center" gap={2}>
        <Checkbox id={`${id}-disabled`} checked="indeterminate" disabled />
        <Label htmlFor={`${id}-disabled`} variant="subtle">
          Disabled
        </Label>
      </Flex>
    </Flex>
  );
};

export default Component;
