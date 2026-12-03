// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Box } from '../Box';
import { Flex } from '../Flex';
import { Text } from './Text';

const Component: Meta<typeof Text> = {
  title: 'Components/Text',
  component: Text,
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

const Template: StoryFn<typeof Text> = (args) => <Text {...args}>Makes Networking Boring</Text>;

export const Basic: StoryFn<typeof Text> = Template.bind({});

Basic.args = {};

const VARIANT_PARENTS = ['$primary', '$red10'];

export const Variant: StoryFn<typeof Text> = ({ ...args }) => (
  <Flex
    align="center"
    justify="center"
    css={{
      height: 100,
    }}
    gap={2}
  >
    <Text {...args} variant="default">
      Default
    </Text>
    <Text {...args} variant="subtle">
      Subtle
    </Text>
    <Text {...args} variant="contrast">
      Contrast
    </Text>
    <Text {...args} variant="red">
      Red (error text)
    </Text>
    <Text {...args} variant="invalid">
      Invalid (invalid field)
    </Text>
  </Flex>
);

export const Transform: StoryFn<typeof Text> = ({ ...args }) => (
  <Flex gap={2}>
    <Text {...args}>default text</Text>
    <Text {...args} transform="uppercase">
      uppercase text
    </Text>
    <Text {...args} transform="capitalize">
      capitalize text
    </Text>
    <Text {...args} transform="capitalizeWords">
      capitalize each word
    </Text>
    {VARIANT_PARENTS.map((color) => (
      <Flex
        key={color}
        direction="column"
        align="center"
        justify="center"
        css={{
          color,
          border: '1px dashed currentColor',
          height: 100,
          width: 100,
          position: 'relative',
        }}
      >
        <Text {...args} variant="inherit">
          Inherit
        </Text>
        <Box css={{ position: 'absolute', bottom: 0, fontSize: '$1' }}>Parent color</Box>
      </Flex>
    ))}
  </Flex>
);

const SIZES = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'] as const;

const SIZE_PARENTS = ['$4', '$12'];

export const Size: StoryFn<typeof Text> = ({ ...args }) => (
  <Flex gap={2} direction="column">
    {SIZES.map((size) => (
      <Text key={size} {...args} size={size}>
        Makes Networking Boring
      </Text>
    ))}
    {SIZE_PARENTS.map((fontSize) => (
      <Flex
        key={fontSize}
        css={{
          fontSize,
          border: '1px dashed',
          borderColor: '$hiContrast',
          justifyContent: 'space-between',
        }}
      >
        <Text {...args} size="inherit">
          Inherit
        </Text>
        <Box css={{ color: '$hiContrast' }}>Parent fontSize</Box>
      </Flex>
    ))}
  </Flex>
);

export const Weight: StoryFn<typeof Text> = (args) => (
  <Flex gap={2} direction="column">
    <Text {...args}>Default</Text>
    <Text {...args} weight="light">
      Light
    </Text>
    <Text {...args} weight="regular">
      Regular
    </Text>
    <Text {...args} weight="medium">
      Medium
    </Text>
    <Text {...args} weight="semiBold">
      SemiBold
    </Text>
    <Text {...args} weight="bold">
      Bold
    </Text>
  </Flex>
);

export default Component;
