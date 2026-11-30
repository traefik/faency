import { InfoCircledIcon } from '@radix-ui/react-icons';
// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { Avatar } from '../Avatar';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { Flex } from '../Flex';
import { Text } from '../Text';
import { Li, Ol, Ul } from './List';

const Component: Meta<typeof Ul> = {
  title: 'Components/List',
  component: Ul,
};

const Template: StoryFn<typeof Ul> = (args) => (
  <Ul {...args}>
    <Li>Dashboard</Li>
    <Li>
      Profile
      <Ul>
        <Li>Account</Li>
        <Li>
          Security
          <Ul>
            <Li>Two-factor auth</Li>
            <Li>Sessions</Li>
          </Ul>
        </Li>
        <Li>Notifications</Li>
      </Ul>
    </Li>
    <Li>Settings</Li>
    <Li>Help</Li>
  </Ul>
);

export const Basic: StoryFn<typeof Ul> = Template.bind({});

export const Checkboxes: StoryFn<typeof Ul> = (args) => (
  <Ul {...args}>
    <Li>
      <input type="checkbox" aria-label="Dashboard" />
      Dashboard
    </Li>
    <Li>
      <input type="checkbox" aria-label="Profile" />
      Profile
      <Ul>
        <Li>
          <input type="checkbox" aria-label="Account" />
          Account
        </Li>
        <Li>
          <input type="checkbox" aria-label="Security" />
          Security
          <Ul>
            <Li>
              <input type="checkbox" aria-label="Two-factor auth" />
              Two-factor auth
            </Li>
            <Li>
              <input type="checkbox" aria-label="Sessions" />
              Sessions
            </Li>
          </Ul>
        </Li>
        <Li>
          <input type="checkbox" aria-label="Notifications" />
          Notifications
        </Li>
      </Ul>
    </Li>
    <Li>
      <input type="checkbox" aria-label="Settings" />
      Settings
    </Li>
    <Li>
      <input type="checkbox" aria-label="Help" />
      Help
    </Li>
  </Ul>
);

export const Ordered: StoryFn<typeof Ol> = (args) => (
  <Ol {...args}>
    <Li>Dashboard</Li>
    <Li>
      Profile
      <Ol>
        <Li>Account</Li>
        <Li>
          Security
          <Ol>
            <Li>Two-factor auth</Li>
            <Li>Sessions</Li>
          </Ol>
        </Li>
        <Li>Notifications</Li>
      </Ol>
    </Li>
    <Li>Settings</Li>
    <Li>Help</Li>
  </Ol>
);

export const Interactive: StoryFn<typeof Ul> = Template.bind({});
Interactive.args = {
  interactive: true,
};

export const Users: StoryFn<typeof Ul> = (args) => (
  <Ul css={{ listStyleType: 'none' }} {...args}>
    <Li gap={3}>
      <Avatar src="https://picsum.photos/100" />
      <Flex align="start" direction="column">
        <Text size="3">John Doe</Text>
        <Text size="1">john.doe@john.doe</Text>
      </Flex>
    </Li>
    <Li gap={3}>
      <Avatar src="https://picsum.photos/42" />
      <Flex align="start" direction="column">
        <Text size="3">Jane Doe</Text>
        <Text size="1">jane.doe@jane.doe</Text>
      </Flex>
    </Li>
    <Li gap={3}>
      <Avatar src="https://picsum.photos/67" />
      <Flex align="start" direction="column">
        <Text size="3">Doe Jane</Text>
        <Text size="1">doe.jane@doe.jane</Text>
      </Flex>
    </Li>
  </Ul>
);
Users.args = {
  interactive: true,
};

export const Controls: StoryFn<typeof Ul> = (args) => (
  <Ul css={{ listStyleType: 'none' }} {...args}>
    <Li gap={3} elevation={1} controls={<Checkbox aria-label="Select John Doe" />}>
      <Avatar src="https://picsum.photos/100" />
      <Flex align="start" direction="column">
        <Text size="3">John Doe</Text>
        <Text size="1">john.doe@john.doe</Text>
      </Flex>
    </Li>
    <Li gap={3} controls={<Button variant="red">Delete</Button>}>
      <Avatar src="https://picsum.photos/42" />
      <Flex align="start" direction="column">
        <Text size="3">Jane Doe</Text>
        <Text size="1">jane.doe@jane.doe</Text>
      </Flex>
    </Li>
    <Li gap={3} controls={<InfoCircledIcon role="img" aria-label="Info" />}>
      <Avatar src="https://picsum.photos/67" />
      <Flex align="start" direction="column">
        <Text size="3">Doe Jane</Text>
        <Text size="1">doe.jane@doe.jane</Text>
      </Flex>
    </Li>
  </Ul>
);
Controls.args = {
  interactive: true,
};

const SettingsItems = () => (
  <>
    <Li>General</Li>
    <Li>Billing</Li>
  </>
);

// Nested lists must be direct children of Li (or in a fragment): wrap only the items in components.
export const NestedLists: StoryFn<typeof Ul> = (args) => (
  <Ul {...args}>
    <Li>
      Profile
      <Ul>
        <Li>Account</Li>
        <Li>Security</Li>
      </Ul>
    </Li>
    <Li>
      Notifications
      <>
        <Ul>
          <Li>Email</Li>
          <Li>Push</Li>
        </Ul>
      </>
    </Li>
    <Li>
      Settings
      <Ul>
        <SettingsItems />
      </Ul>
    </Li>
  </Ul>
);
NestedLists.args = {
  interactive: true,
};

export default Component;
