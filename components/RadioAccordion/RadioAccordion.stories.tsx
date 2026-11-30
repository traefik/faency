// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { AccordionContent, AccordionItem, AccordionRoot, AccordionTrigger } from '../Accordion';
import { Box } from '../Box';
import { Text } from '../Text';
import {
  RadioAccordionContent,
  RadioAccordionItem,
  RadioAccordionRoot,
  RadioAccordionTrigger,
} from './RadioAccordion';

const Component: Meta<typeof RadioAccordionRoot> = {
  title: 'Components/RadioAccordion',
  component: RadioAccordionRoot,
};

type BasicArgs = React.ComponentProps<typeof RadioAccordionRoot> & {
  size?: React.ComponentProps<typeof RadioAccordionTrigger>['size'];
};

export const Basic: StoryFn<BasicArgs> = ({ size, ...args }) => (
  <Box css={{ width: 300 }}>
    <RadioAccordionRoot {...args}>
      <RadioAccordionItem value="item-1">
        <RadioAccordionTrigger size={size}>Item1 Trigger</RadioAccordionTrigger>
        <RadioAccordionContent size={size}>Item1 Content</RadioAccordionContent>
      </RadioAccordionItem>
      <RadioAccordionItem value="item-2">
        <RadioAccordionTrigger size={size}>Item2 Trigger</RadioAccordionTrigger>
        <RadioAccordionContent size={size}>Item2 Content</RadioAccordionContent>
      </RadioAccordionItem>
      <RadioAccordionItem value="item-3">
        <RadioAccordionTrigger size={size}>Item3 Trigger</RadioAccordionTrigger>
        <RadioAccordionContent size={size}>Item3 Content</RadioAccordionContent>
      </RadioAccordionItem>
    </RadioAccordionRoot>
  </Box>
);
Basic.argTypes = {
  size: {
    control: 'inline-radio',
    options: ['small', 'medium', 'large'],
  },
};

export const UnderAccordion: StoryFn<typeof RadioAccordionRoot> = (args) => (
  <AccordionRoot type="single" collapsible>
    <AccordionItem value="default" css={{ boxShadow: 'none' }}>
      <AccordionTrigger>
        <Text>Open the accordion</Text>
      </AccordionTrigger>
      <AccordionContent>
        <RadioAccordionRoot {...args}>
          <RadioAccordionItem value="item-1">
            <RadioAccordionTrigger>Item1 Trigger</RadioAccordionTrigger>
            <RadioAccordionContent>Item1 Content</RadioAccordionContent>
          </RadioAccordionItem>
          <RadioAccordionItem value="item-2">
            <RadioAccordionTrigger>Item2 Trigger</RadioAccordionTrigger>
            <RadioAccordionContent>Item2 Content</RadioAccordionContent>
          </RadioAccordionItem>
          <RadioAccordionItem value="item-3">
            <RadioAccordionTrigger>Item3 Trigger</RadioAccordionTrigger>
            <RadioAccordionContent>Item3 Content</RadioAccordionContent>
          </RadioAccordionItem>
        </RadioAccordionRoot>
      </AccordionContent>
    </AccordionItem>
  </AccordionRoot>
);

export default Component;
