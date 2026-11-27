// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Link } from './Link';

const variants = ['blue', 'primary', 'subtle', 'contrast'] as const;

const Component: Meta<typeof Link> = {
  title: 'Components/Link',
  component: Link,
  argTypes: {
    variant: {
      options: variants,
      control: 'inline-radio',
    },
  },
};

const Template: StoryFn<typeof Link> = (args) => (
  <Link href="https://traefik.io" {...args}>
    https://traefik.io
  </Link>
);

export const Basic: StoryFn<typeof Link> = Template.bind({});

Basic.args = {};

export const Variant: StoryFn<typeof Link> = Template.bind({});

Variant.args = {
  variant: 'primary',
};

export default Component;
