// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import ignoreArgType from '../../utils/ignoreArgType';
import { Box } from '../Box';
import { Label } from './Label';

const Component: Meta<typeof Label> = {
  title: 'Components/Label',
  component: Label,
  argTypes: {
    variant: {
      options: ['default', 'subtle', 'contrast', 'invalid'],
      control: 'inline-radio',
    },
    transform: {
      options: ['capitalize', 'capitalizeWords', 'uppercase'],
      control: 'inline-radio',
    },
  },
};

const Template: StoryFn<typeof Label> = ({ id, ...args }) => (
  <Box>
    <Label htmlFor={id} css={{ mr: '$2' }} {...args}>
      Email field
    </Label>
    <input id={id} name="email" type="email" />
  </Box>
);

export const Basic: StoryFn<typeof Label> = Template.bind({});

Basic.args = {
  id: 'basic',
};
ignoreArgType('id', Basic);

export const Capitalized: StoryFn<typeof Label> = Template.bind({});

Capitalized.args = {
  id: 'capitalize',
};
ignoreArgType('id', Capitalized);

export const CapitalizedWords: StoryFn<typeof Label> = Template.bind({});

CapitalizedWords.args = {
  id: 'capitalize-words',
  transform: 'capitalizeWords',
};
ignoreArgType('id', CapitalizedWords);

export const Uppercased: StoryFn<typeof Label> = Template.bind({});
Uppercased.args = {
  id: 'uppercase',
  transform: 'uppercase',
};
ignoreArgType('id', Uppercased);

export const Invalid: StoryFn<typeof Label> = Template.bind({});
Invalid.args = {
  id: 'invalidvariant',
  variant: 'invalid',
};
ignoreArgType('id', Invalid);

export const Disabled: StoryFn<typeof Label> = ({ id, ...args }) => (
  <Box>
    <Label htmlFor={id} css={{ mr: '$2' }} variant="subtle" {...args}>
      Email field
    </Label>
    <input id={id} name="email" type="email" disabled />
  </Box>
);
Disabled.args = {
  id: 'subtledisabled',
};
ignoreArgType('id', Disabled);

export const FocusContrast: StoryFn<typeof Label> = ({ id, ...args }) => {
  const [hasFocus, setHasFocus] = React.useState(false);

  const onFocus = React.useCallback(() => {
    setHasFocus(true);
  }, [setHasFocus]);

  const onBlur = React.useCallback(() => {
    setHasFocus(false);
  }, [setHasFocus]);

  return (
    <Box>
      <Label variant={hasFocus ? 'contrast' : 'default'} htmlFor={id} css={{ mr: '$2' }} {...args}>
        Email field
      </Label>
      <input id={id} name="email" type="email" onFocus={onFocus} onBlur={onBlur} />
    </Box>
  );
};
FocusContrast.args = {
  id: 'focuscontrastvariants',
};
ignoreArgType('id', FocusContrast);

export default Component;
