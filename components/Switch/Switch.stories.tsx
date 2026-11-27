// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { FIELD_STORY_ARG_TYPES, FieldStoryArgs } from '../../utils/fieldStoryArgs';
import ignoreArgType from '../../utils/ignoreArgType';
import { Field } from '../Field';
import { Flex } from '../Flex';
import { Label } from '../Label';
import { Switch } from './Switch';

const Component: Meta<typeof Switch> = {
  title: 'Components/Switch',
  component: Switch,
  argTypes: {
    onClick: { action: 'clicked' },
    size: { options: ['1', '2'], control: 'inline-radio' },
  },
};

const Template: StoryFn<typeof Switch> = (args) => <Switch {...args} />;

export const Basic: StoryFn<typeof Switch> = Template.bind({});

Basic.args = {};

export const Large: StoryFn<typeof Switch> = Template.bind({});

Large.args = { size: '2' };

export const Disabled: StoryFn<typeof Switch> = Template.bind({});

Disabled.args = { disabled: true };

export const Labelled: StoryFn<typeof Switch> = ({ id, ...args }) => (
  <Flex align="center">
    <Label variant="contrast" htmlFor={id}>
      label
    </Label>
    <Switch id={id} {...args} />
  </Flex>
);
Labelled.args = {
  id: 'labelled',
};
ignoreArgType('id', Labelled);

type ExtendedSwitchProps = React.ComponentProps<typeof Switch> & {
  invalid?: boolean;
};

export const LabelAndTitle: StoryFn<(props: ExtendedSwitchProps) => JSX.Element> = ({
  id,
  onFocus,
  onBlur,
  invalid,
  disabled,
  ...args
}) => {
  const [hasFocus, setHasFocus] = React.useState(false);

  const titleVariant = React.useMemo(() => {
    if (disabled) {
      return 'subtle';
    }
    if (invalid) {
      return 'invalid';
    }
    if (hasFocus) {
      return 'contrast';
    }
    return 'default';
  }, [invalid, disabled, hasFocus]);

  const labelVariant = React.useMemo(() => {
    if (invalid) {
      return 'invalid';
    }
    if (disabled) {
      return 'subtle';
    }
    return 'contrast';
  }, [invalid, disabled]);

  const handleFocus = React.useCallback(
    (e: React.FocusEvent<HTMLButtonElement>) => {
      if (onFocus) {
        onFocus(e);
      }
      setHasFocus(true);
    },
    [onFocus, setHasFocus],
  );

  const handleBlur = React.useCallback(
    (e: React.FocusEvent<HTMLButtonElement>) => {
      if (onBlur) {
        onBlur(e);
      }
      setHasFocus(false);
    },
    [onBlur, setHasFocus],
  );

  return (
    <>
      <Label htmlFor={id} variant={titleVariant}>
        title
      </Label>
      <Flex align="center">
        <Label variant={labelVariant} htmlFor={id}>
          label
        </Label>
        <Switch id={id} disabled={disabled} onBlur={handleBlur} onFocus={handleFocus} {...args} />
      </Flex>
    </>
  );
};
LabelAndTitle.args = {
  id: 'label-title',
  invalid: false,
  disabled: false,
};
ignoreArgType('id', LabelAndTitle);

export const WithField: StoryFn<React.ComponentProps<typeof Switch> & FieldStoryArgs> = ({
  label,
  description,
  error,
  ...args
}) => (
  <Field label={label} description={description} error={error} labelPosition="end">
    <Switch {...args} />
  </Field>
);
WithField.args = {
  label: 'Notifications',
  description: 'Use Field to give the switch a label, a description and an error.',
  error: 'Turn on the notifications.',
};
WithField.argTypes = FIELD_STORY_ARG_TYPES;

export const ReadOnly: StoryFn = () => (
  <Flex direction="column" gap={3}>
    <Field label="Maintenance mode" labelPosition="end">
      <Switch as="span" checked />
    </Field>
    <Field label="Rate limiting" labelPosition="end">
      <Switch as="span" />
    </Field>
    <Field label="Legacy routing" labelPosition="end">
      <Switch as="span" size="2" checked disabled />
    </Field>
  </Flex>
);

export default Component;
