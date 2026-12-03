// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Blockquote } from './Blockquote';

const Component: Meta<typeof Blockquote> = {
  title: 'Components/Blockquote',
  component: Blockquote,
  argTypes: {
    size: {
      control: 'select',
      options: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', 'inherit'],
    },
    weight: {
      control: 'inline-radio',
      options: ['light', 'regular', 'medium', 'semiBold', 'bold'],
    },
    variant: {
      control: 'inline-radio',
      options: ['default', 'subtle', 'contrast', 'red', 'invalid', 'inherit'],
    },
    transform: {
      control: 'inline-radio',
      options: ['uppercase', 'capitalize', 'capitalizeWords'],
    },
    gradient: { control: 'boolean' },
    noWrap: { control: 'boolean' },
  },
};

const Template: StoryFn<typeof Blockquote> = (args) => (
  <Blockquote {...args}>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</Blockquote>
);

export const Basic: StoryFn<typeof Blockquote> = Template.bind({});

export default Component;
