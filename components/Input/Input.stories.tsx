import { EyeOpenIcon, MagnifyingGlassIcon } from '@radix-ui/react-icons';
// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { FIELD_STORY_ARG_TYPES, FieldStoryArgs } from '../../utils/fieldStoryArgs';
import ignoreArgType from '../../utils/ignoreArgType';
import { Box } from '../Box';
import { Field } from '../Field';
import { Flex } from '../Flex';
import { Label } from '../Label';
import { Input } from './Input';

const Component: Meta<typeof Input> = {
  title: 'Components/Input',
  component: Input,
  argTypes: {
    onClick: { action: 'clicked' },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    variant: { control: 'inline-radio', options: [undefined, 'ghost'] },
    state: { control: 'inline-radio', options: [undefined, 'invalid'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Icons in `startAdornment` and `endAdornment` are decorative: give them `aria-hidden`. An adornment that does an action must be a `button` with an `aria-label`, as in the TextField clear and password buttons.',
      },
    },
  },
};

export const Basic: StoryFn<typeof Input> = ({ id, ...args }) => (
  <Flex direction="column" gap={2}>
    <Box>
      <Label htmlFor={`${id}-small`}>Small</Label>
      <Input id={`${id}-small`} size="small" {...args} />
    </Box>

    <Box>
      <Label htmlFor={`${id}-default`}>Default</Label>
      <Input id={`${id}-default`} {...args} />
    </Box>

    <Box>
      <Label htmlFor={`${id}-large`}>Large</Label>
      <Input id={`${id}-large`} size="large" {...args} />
    </Box>

    <Box>
      <Label htmlFor={`${id}-ghost`}>Ghost</Label>
      <Input id={`${id}-ghost`} variant="ghost" {...args} />
    </Box>

    <Box>
      <Label htmlFor={`${id}-adornments`}>Adornments</Label>
      <Input
        id={`${id}-adornments`}
        startAdornment={<MagnifyingGlassIcon aria-hidden />}
        endAdornment={<EyeOpenIcon aria-hidden />}
        {...args}
      />
    </Box>
  </Flex>
);
Basic.args = { placeholder: 'placeholder' };
ignoreArgType('id', Basic);

const INPUT_TYPES = [
  'button',
  'checkbox',
  'reset',
  'submit',
  'color',
  'file',
  'password',
  'radio',
  'range',
  'date',
  'datetime-local',
  'month',
  'time',
  'week',
  'email',
  'number',
  'search',
  'tel',
  'text',
  'url',
];

export const Types: StoryFn<typeof Input> = ({ ...args }) => (
  <Flex direction="column" gap={2}>
    {INPUT_TYPES.map((type) => (
      <Box key={type}>
        <Label htmlFor={`types-${type}`}>{type}</Label>
        <Input id={`types-${type}`} {...args} type={type} />
      </Box>
    ))}
  </Flex>
);

Types.args = {};

export const Invalid: StoryFn<typeof Input> = Basic.bind({});
Invalid.args = { id: 'invalid', state: 'invalid' };
ignoreArgType('id', Invalid);

export const Disabled: StoryFn<typeof Input> = Basic.bind({});

Disabled.args = { id: 'disabled', disabled: true, defaultValue: 'value' };
ignoreArgType('id', Disabled);

export const ReadOnly: StoryFn<typeof Input> = Basic.bind({});
ReadOnly.args = { id: 'readonly', readOnly: true, defaultValue: 'value' };
ignoreArgType('id', ReadOnly);

export const Ghost: StoryFn<typeof Input> = (args) => (
  <Flex direction="column" gap={2}>
    <Box>
      <Label htmlFor="ghost-small">Small</Label>
      <Input id="ghost-small" size="small" {...args} />
    </Box>
    <Box>
      <Label htmlFor="ghost-default">Default</Label>
      <Input id="ghost-default" {...args} />
    </Box>
    <Box>
      <Label htmlFor="ghost-large">Large</Label>
      <Input id="ghost-large" size="large" {...args} />
    </Box>
    <Box>
      <Label htmlFor="ghost-invalid">Invalid</Label>
      <Input id="ghost-invalid" state="invalid" {...args} />
    </Box>
    <Box>
      <Label htmlFor="ghost-disabled">Disabled</Label>
      <Input id="ghost-disabled" disabled {...args} />
    </Box>
    <Box>
      <Label htmlFor="ghost-readonly">ReadOnly</Label>
      <Input id="ghost-readonly" readOnly {...args} />
    </Box>
    <Box>
      <Label htmlFor="ghost-adornments">Adornments</Label>
      <Input
        id="ghost-adornments"
        startAdornment={<MagnifyingGlassIcon aria-hidden />}
        endAdornment={<EyeOpenIcon aria-hidden />}
        {...args}
      />
    </Box>
  </Flex>
);
Ghost.args = { defaultValue: 'value', variant: 'ghost' };

export const Adornments: StoryFn<typeof Input> = Basic.bind({});
Adornments.args = {
  id: 'adornments',
  startAdornment: <MagnifyingGlassIcon aria-hidden />,
  endAdornment: <EyeOpenIcon aria-hidden />,
};
Adornments.argTypes = {
  startAdornment: {
    options: ['search', 'eye'],
    mapping: {
      search: <MagnifyingGlassIcon aria-hidden />,
      eye: <EyeOpenIcon aria-hidden />,
    },
  },
  endAdornment: {
    options: ['search', 'eye'],
    mapping: {
      search: <MagnifyingGlassIcon aria-hidden />,
      eye: <EyeOpenIcon aria-hidden />,
    },
  },
};
ignoreArgType('id', Adornments);

export const Autofill: StoryFn<typeof Input> = (args) => (
  <form>
    <Flex direction="column" gap={2}>
      <Box>
        <Label htmlFor="autofill-small">Small</Label>
        <Input
          id="autofill-small"
          name="ship-city"
          autoComplete="shipping locality"
          size="small"
          {...args}
        />
      </Box>
      <Box>
        <Label htmlFor="autofill-default">Default</Label>
        <Input
          id="autofill-default"
          name="ship-organization"
          autoComplete="shipping organization"
          {...args}
        />
      </Box>
      <Box>
        <Label htmlFor="autofill-large">Large</Label>
        <Input
          id="autofill-large"
          name="ship-address"
          autoComplete="shipping street-address"
          size="large"
          {...args}
        />
      </Box>
      <Box>
        <Label htmlFor="autofill-ghost">Ghost</Label>
        <Input
          id="autofill-ghost"
          name="ship-city"
          autoComplete="shipping locality"
          variant="ghost"
          {...args}
        />
      </Box>
      <Box>
        <Label htmlFor="autofill-invalid">Invalid</Label>
        <Input
          id="autofill-invalid"
          name="ship-zip"
          autoComplete="shipping postal-code"
          state="invalid"
          {...args}
        />
      </Box>
      <Box>
        <Label htmlFor="autofill-adornments">Adornments</Label>
        <Input
          id="autofill-adornments"
          name="ship-country"
          autoComplete="shipping country"
          startAdornment={<MagnifyingGlassIcon aria-hidden />}
          endAdornment={<EyeOpenIcon aria-hidden />}
          {...args}
        />
      </Box>
    </Flex>
  </form>
);

export const WithField: StoryFn<React.ComponentProps<typeof Input> & FieldStoryArgs> = ({
  label,
  description,
  error,
  ...args
}) => (
  <Field label={label} description={description} error={error}>
    <Input placeholder="my-gateway" {...args} />
  </Field>
);
WithField.args = {
  label: 'Name',
  description: 'Use Field to give the input a label, a description and an error.',
  error: 'The name is required.',
};
WithField.argTypes = FIELD_STORY_ARG_TYPES;

export default Component;
