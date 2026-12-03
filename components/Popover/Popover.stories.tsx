import { HamburgerMenuIcon } from '@radix-ui/react-icons';
// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Button } from '../Button';
import { Container } from '../Container';
import { Flex } from '../Flex';
import { Text } from '../Text';
import {
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverPortal,
  PopoverTrigger,
} from './Popover';

const Component: Meta<typeof Popover> = {
  title: 'Components/Popover',
  component: Popover,
};

const Template: StoryFn<typeof Popover> = (args) => (
  <Container>
    <Popover {...args}>
      <PopoverTrigger as={Button}>Open</PopoverTrigger>
      <PopoverPortal>
        <PopoverContent>
          <PopoverClose as={Button} ghost>
            Close
          </PopoverClose>
        </PopoverContent>
      </PopoverPortal>
    </Popover>
  </Container>
);

export const Basic: StoryFn<typeof Popover> = Template.bind({});

export const RichContent: StoryFn<typeof Popover> = (args) => (
  <Container>
    <Popover {...args}>
      <PopoverTrigger as={Button}>Open</PopoverTrigger>
      <PopoverPortal>
        <PopoverContent css={{ p: '$3' }}>
          <Text as="p" css={{ mb: '$2', color: 'currentColor' }}>
            Lorem ipsum dolor sit, amet consectetur adipisicing elit. Recusandae iure tenetur velit
            animi magni rerum nulla totam reprehenderit, cum fugit omnis optio dicta molestias
            dolore itaque voluptatibus obcaecati eligendi. Architecto.
          </Text>
          <Flex justify="space-between">
            <Button variant="secondary">Learn more</Button>
            <PopoverClose as={Button} variant="primary">
              Close
            </PopoverClose>
          </Flex>
        </PopoverContent>
      </PopoverPortal>
    </Popover>
  </Container>
);

export const IconTrigger: StoryFn<typeof Popover> = (args) => (
  <Container>
    <Popover {...args}>
      <PopoverTrigger as={Button} size="small">
        <HamburgerMenuIcon />
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent arrowCss={{ fill: '$primary' }} css={{ bc: '$primary', p: '$2' }}>
          <Text css={{ c: '$loContrast' }}>Content</Text>
        </PopoverContent>
      </PopoverPortal>
    </Popover>
  </Container>
);

export const RowAnchor: StoryFn<typeof Popover> = (args) => (
  <Container>
    <Popover {...args}>
      <PopoverAnchor css={{ bc: '$01dp', p: '$2', display: 'inline-block', c: '$hiContrast' }}>
        Click on
        <PopoverTrigger as={Button} size="small" css={{ mx: '$2' }}>
          <HamburgerMenuIcon />
        </PopoverTrigger>
        to open the anchor
      </PopoverAnchor>
      <PopoverPortal>
        <PopoverContent arrowCss={{ fill: '$primary' }} css={{ bc: '$primary', p: '$2' }}>
          <Text css={{ c: '$loContrast' }}>Content</Text>
        </PopoverContent>
      </PopoverPortal>
    </Popover>
  </Container>
);

export default Component;
