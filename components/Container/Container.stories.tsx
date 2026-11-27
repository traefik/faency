// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Paragraph } from '../Paragraph';
import { Container } from './Container';

const Component: Meta<typeof Container> = {
  title: 'Components/Container',
  component: Container,
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['1', '2', '3', '4'],
    },
    noGutter: {
      control: 'boolean',
    },
  },
};

const Template: StoryFn<typeof Container> = (args) => (
  <Container {...args} css={{ bc: '$deepBlue3' }}>
    <Paragraph>
      Lorem ipsum, dolor sit amet consectetur adipisicing elit. Quo, iste. Perferendis saepe aperiam
      repudiandae, a ea labore error iure! Doloribus sunt earum, aperiam facilis ex corporis veniam
      deleniti voluptatibus laudantium? Lorem ipsum dolor sit amet consectetur, adipisicing elit.
      Reiciendis consequatur harum quibusdam! Facilis aspernatur est fugiat laudantium officiis. Aut
      labore asperiores qui iure earum culpa, voluptatum explicabo commodi quis dolorem? Lorem ipsum
      dolor sit, amet consectetur adipisicing elit. Dolore dolorum deserunt, consectetur numquam
      minus error dolorem? Explicabo iure quidem, maxime fugit quos obcaecati, molestiae nemo nobis
      aliquid saepe, impedit at.
    </Paragraph>
  </Container>
);

export const Basic: StoryFn<typeof Container> = Template.bind({});

Basic.args = {};

export const Size: StoryFn<typeof Container> = Template.bind({});

Size.args = { size: '1' };

export const NoGutter: StoryFn<typeof Container> = Template.bind({});

NoGutter.args = { noGutter: true };

export default Component;
