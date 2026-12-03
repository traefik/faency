import { InfoCircledIcon } from '@radix-ui/react-icons';
// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Flex } from '../Flex';
import { Text } from '../Text';
import { Button } from './Button';

const Component: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  argTypes: {
    onClick: { action: 'clicked' },
    size: { options: ['small', 'medium', 'large'], control: 'inline-radio' },
    variant: { options: ['primary', 'secondary', 'red'], control: 'inline-radio' },
    state: { options: ['active', 'waiting', undefined], control: 'inline-radio' },
    ghost: { control: 'boolean' },
    rounded: { control: 'boolean' },
  },
};

const Template: StoryFn<typeof Button> = (args) => <Button {...args}>Button</Button>;

export const Primary: StoryFn<typeof Button> = Template.bind({});

Primary.args = {};

export const Secondary: StoryFn<typeof Button> = Template.bind({});

Secondary.args = {
  variant: 'secondary',
};

export const Red: StoryFn<typeof Button> = Template.bind({});

Red.args = {
  variant: 'red',
};

export const Ghost: StoryFn<typeof Button> = Template.bind({});

Ghost.args = {
  ghost: true,
  variant: 'secondary',
};

export const Disabled: StoryFn<typeof Button> = Template.bind({});

Disabled.args = {
  disabled: true,
};

const TemplateWithIcon: StoryFn<typeof Button> = (args) => (
  <Button {...args}>
    <Flex gap={2} align="center">
      <InfoCircledIcon />
      <Text css={{ color: 'currentColor', lineHeight: 'normal' }}>Button</Text>
    </Flex>
  </Button>
);

export const WithIcon: StoryFn<typeof Button> = TemplateWithIcon.bind({});

const TemplateWithActive: StoryFn<typeof Button> = ({ ...args }) => {
  const [active, setActive] = React.useState(0);

  return (
    <>
      <Text css={{ pb: '$3' }}>Tab {active + 1} is active</Text>
      <Flex gap={3}>
        {[...Array(4)].map((_, i) => (
          <Button
            key={`button-story-${i}`}
            {...args}
            {...(active === i ? { state: 'active' as const } : {})}
            onClick={() => setActive(i)}
          >
            Tab {i + 1}
          </Button>
        ))}
      </Flex>
    </>
  );
};

export const Active: StoryFn<typeof Button> = TemplateWithActive.bind({});

Active.args = {};

export const Waiting: StoryFn<typeof Button> = Template.bind({});

Waiting.args = {
  state: 'waiting',
};

export const ButtonLink: StoryFn<typeof Button> = (args) => (
  <Button as="a" href="https://traefik.io" css={{ textDecoration: 'none' }} {...args}>
    Button
  </Button>
);
ButtonLink.argTypes = {
  state: {
    options: ['waiting', undefined],
    control: 'inline-radio',
  },
};

export default Component;
