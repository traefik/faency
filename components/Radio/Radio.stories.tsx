// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { FIELD_STORY_ARG_TYPES, FieldStoryArgs } from '../../utils/fieldStoryArgs';
import { Field } from '../Field';
import { Flex } from '../Flex';
import { Label } from '../Label';
import { Radio, RadioGroup } from './Radio';

const Component: Meta<typeof Radio> = {
  title: 'Components/Radio',
  component: Radio,
  argTypes: {
    size: { control: 'inline-radio', options: ['1', '2'] },
  },
};

const Template: StoryFn<typeof Radio> = ({ value, ...rest }) => (
  <RadioGroup defaultValue="1">
    <Radio value={value || '1'} css={{ mr: '$5' }} {...rest} />
    <Radio value={value || '2'} css={{ mr: '$5' }} {...rest} />
  </RadioGroup>
);

export const Basic: StoryFn<typeof Radio> = Template.bind({});

Basic.args = {};

export const Size: StoryFn<typeof Radio> = Template.bind({});

Size.args = {
  size: '2',
};

export const Disabled: StoryFn<typeof Radio> = Template.bind({});

Disabled.args = {
  disabled: true,
  size: '2',
};

const RadioOptions = ({ disabled }: { disabled?: boolean }) => {
  const id = React.useId();

  return (
    <RadioGroup css={{ gap: '$3' }} disabled={disabled}>
      {['Small', 'Large'].map((option) => (
        <Flex key={option} align="center" gap={1}>
          <Radio value={option.toLowerCase()} id={`${id}-${option}`} />
          <Label htmlFor={`${id}-${option}`} variant={disabled ? 'subtle' : 'default'}>
            {option}
          </Label>
        </Flex>
      ))}
    </RadioGroup>
  );
};

export const WithField: StoryFn<React.ComponentProps<typeof Radio> & FieldStoryArgs> = ({
  label,
  description,
  error,
  disabled,
}) => (
  <Field label={label} description={description} error={error} disabled={disabled}>
    <RadioOptions disabled={disabled} />
  </Field>
);
WithField.args = {
  label: 'Size',
  description: 'Use Field to give the radio group a label, a description and an error.',
  error: 'Select a size.',
};
WithField.argTypes = FIELD_STORY_ARG_TYPES;

export default Component;
