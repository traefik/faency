// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React from 'react';

import { FIELD_STORY_ARG_TYPES, FieldStoryArgs } from '../../utils/fieldStoryArgs';
import { Badge } from '../Badge';
import { Box } from '../Box';
import { Checkbox } from '../Checkbox';
import { Field } from '../Field';
import { Flex } from '../Flex';
import { Input } from '../Input';
import { Text } from '../Text';
import {
  Select,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectProps,
  SelectSeparator,
} from './Select';

const Component: Meta<typeof Select> = {
  title: 'Components/Select',
  component: Select,
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    variant: { control: 'inline-radio', options: [undefined, 'ghost'] },
    state: { control: 'inline-radio', options: [undefined, 'invalid'] },
    disabled: { control: 'boolean' },
    searchable: { control: 'boolean' },
  },
};

const OPTIONS = ['Option 1', 'Option 2', 'Option 3', 'Option 4', 'Option 5'];

const optionValue = (label: string) => label.toLowerCase().replace(' ', '');

const Options = () => (
  <>
    {OPTIONS.map((label) => (
      <SelectItem key={label} value={optionValue(label)}>
        {label}
      </SelectItem>
    ))}
  </>
);

const Template: StoryFn<typeof Select> = (args) => (
  <Select aria-label="Option" {...args}>
    <Options />
  </Select>
);

export const Basic: StoryFn<typeof Select> = Template.bind({});

Basic.args = { placeholder: 'Pick an option', size: 'medium' };

export const Size: StoryFn<typeof Select> = Template.bind({});

Size.args = { size: 'large', placeholder: 'placeholder' };

export const Variant: StoryFn<typeof Select> = Template.bind({});

Variant.args = { variant: 'ghost', defaultValue: 'option3' };

export const State: StoryFn<typeof Select> = Template.bind({});

State.args = { state: 'invalid' };

export const Disabled: StoryFn<typeof Select> = Template.bind({});

Disabled.args = { disabled: true, defaultValue: 'option3' };

export const Overflow: StoryFn<SelectProps & { width: number }> = ({ width, ...args }) => (
  <Select aria-label="Option" css={{ width }} {...args}>
    <SelectItem value="option1">Too long option, I have to cut</SelectItem>
    <SelectItem value="option2">Option 2</SelectItem>
    <SelectItem value="option3">Option 3</SelectItem>
    <SelectItem value="option4">Option 4</SelectItem>
    <SelectItem value="option5">Option 5</SelectItem>
  </Select>
);

Overflow.args = { width: 100, defaultValue: 'option1', size: 'medium' };

Overflow.argTypes = {
  width: {
    control: 'number',
  },
};

export const Autofill: StoryFn<typeof Select> = () => {
  const [invalid, setInvalid] = React.useState(false);

  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <Flex direction="column" gap={3} css={{ maxWidth: 360 }}>
        <Text>
          Chrome autofills a select only in an address form. Click a field and pick a saved address:
          the Country select must keep the Faency colors.
        </Text>
        <Field label="Full name">
          <Input name="name" autoComplete="name" />
        </Field>
        <Field label="Street address">
          <Input name="address" autoComplete="street-address" />
        </Field>
        <Field label="City">
          <Input name="city" autoComplete="address-level2" />
        </Field>
        <Field label="Postal code">
          <Input name="postal-code" autoComplete="postal-code" />
        </Field>
        <Field label="Country" error={invalid ? 'Select a country.' : undefined}>
          <Select name="country" autoComplete="country" placeholder="Select">
            <SelectItem value="FR">France</SelectItem>
            <SelectItem value="DE">Germany</SelectItem>
            <SelectItem value="IT">Italy</SelectItem>
            <SelectItem value="ES">Spain</SelectItem>
            <SelectItem value="GB">United Kingdom</SelectItem>
            <SelectItem value="US">United States</SelectItem>
          </Select>
        </Field>
        <Flex align="center" gap={2}>
          <Checkbox
            id="autofill-invalid"
            checked={invalid}
            onCheckedChange={(checked) => setInvalid(checked === true)}
          />
          <Text as="label" htmlFor="autofill-invalid">
            Show the Country select as invalid
          </Text>
        </Flex>
      </Flex>
    </form>
  );
};

export const WithField: StoryFn<SelectProps & FieldStoryArgs> = ({
  label,
  description,
  error,
  ...args
}) => (
  <Field label={label} description={description} error={error}>
    <Select placeholder="Select" {...args}>
      <SelectItem value="web">web</SelectItem>
      <SelectItem value="websecure">websecure</SelectItem>
    </Select>
  </Field>
);
WithField.args = {
  label: 'Entry point',
  description: 'Use Field to give the select a label, a description and an error.',
  error: 'Select an entry point.',
};
WithField.argTypes = FIELD_STORY_ARG_TYPES;

export const Groups: StoryFn<SelectProps> = (args) => (
  <Select aria-label="Entry point" defaultValue="websecure" css={{ maxWidth: 280 }} {...args}>
    <SelectGroup>
      <SelectLabel>Public</SelectLabel>
      <SelectItem value="web">web</SelectItem>
      <SelectItem value="websecure">websecure</SelectItem>
    </SelectGroup>
    <SelectSeparator />
    <SelectGroup>
      <SelectLabel>Internal</SelectLabel>
      <SelectItem value="metrics">metrics</SelectItem>
      <SelectItem value="traefik" disabled>
        traefik
      </SelectItem>
    </SelectGroup>
  </Select>
);

export const RichItems: StoryFn<SelectProps> = (args) => (
  <Select aria-label="Type" placeholder="Pick a type" css={{ maxWidth: 320 }} {...args}>
    <SelectItem value="http" description="Routes HTTP requests by host, path and headers">
      HTTP
    </SelectItem>
    <SelectItem value="grpc" textValue="gRPC" description="Routes gRPC calls over HTTP/2">
      gRPC{' '}
      <Badge size="small" variant="blue">
        beta
      </Badge>
    </SelectItem>
    <SelectItem value="tcp" description="Raw TCP, routed by SNI only">
      TCP
    </SelectItem>
  </Select>
);

const MANY_OPTIONS = Array.from({ length: 40 }, (_, index) => `Service ${index + 1}`);

const ManyOptions = () => (
  <>
    {MANY_OPTIONS.map((label) => (
      <SelectItem key={label} value={label}>
        {label}
      </SelectItem>
    ))}
  </>
);

const OverflowCase = ({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) => (
  <Flex direction="column" gap={2}>
    <Text weight="medium">{title}</Text>
    <Text size="1" variant="subtle">
      {hint}
    </Text>
    {children}
  </Flex>
);

const caseBox = {
  boxSizing: 'border-box',
  p: '$3',
  border: '1px dashed',
  borderColor: '$divider',
  borderRadius: '$3',
};

export const ListOverflow: StoryFn = () => (
  <Flex direction="column" gap={6}>
    <Box
      css={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: '$6',
        alignItems: 'start',
      }}
    >
      <OverflowCase title="Clipping parent" hint="overflow: hidden, the list must not be cut.">
        <Box css={{ ...caseBox, height: 66, overflow: 'hidden' }}>
          <Select aria-label="Option" placeholder="Pick an option">
            <Options />
          </Select>
        </Box>
      </OverflowCase>

      <OverflowCase
        title="Scrolled parent"
        hint="Scroll the box, then open: the list opens at the trigger."
      >
        <Box css={{ ...caseBox, height: 120, overflow: 'auto', colorScheme: 'light dark' }}>
          <Box css={{ height: 60 }} />
          <Select aria-label="Option" placeholder="Pick an option">
            <Options />
          </Select>
          <Box css={{ height: 120 }} />
        </Box>
      </OverflowCase>

      <OverflowCase
        title="Lower stacking context"
        hint="The list must cover the sibling below, which has a higher z-index."
      >
        <Box css={{ position: 'relative', height: 138 }}>
          <Box css={{ ...caseBox, position: 'relative', zIndex: 1, transform: 'translateZ(0)' }}>
            <Select aria-label="Option" placeholder="Pick an option">
              <Options />
            </Select>
          </Box>
          <Box
            css={{
              ...caseBox,
              position: 'absolute',
              top: 74,
              left: 0,
              right: 0,
              zIndex: 2,
              bc: '$cardBackground',
            }}
          >
            <Text size="1">Sibling with z-index: 2</Text>
          </Box>
        </Box>
      </OverflowCase>

      <OverflowCase
        title="Long list"
        hint="Scrolls with the wheel, the keyboard and the scrollbar."
      >
        <Box css={caseBox}>
          <Select aria-label="Service" defaultValue="Service 20">
            <ManyOptions />
          </Select>
        </Box>
      </OverflowCase>

      <OverflowCase title="Long labels" hint="The trigger cuts the text, the list wraps it.">
        <Box css={{ ...caseBox, width: 160 }}>
          <Select aria-label="Middleware" defaultValue="long">
            <SelectItem value="long">strip-prefix-api-gateway-production-eu-west-1</SelectItem>
            <SelectItem value="short">rate-limit</SelectItem>
          </Select>
        </Box>
      </OverflowCase>
    </Box>

    <OverflowCase
      title="Bottom of the page"
      hint="Scroll down until this select touches the bottom edge, then open it: the list opens upward."
    >
      <Flex direction="column" justify="end" css={{ ...caseBox, width: 260, height: '100vh' }}>
        <Select aria-label="Service" placeholder="Pick a service">
          <ManyOptions />
        </Select>
      </Flex>
    </OverflowCase>
  </Flex>
);

export const Searchable: StoryFn<SelectProps> = (args) => (
  <Select
    aria-label="Service"
    placeholder="Pick a service"
    searchable
    css={{ maxWidth: 280 }}
    {...args}
  >
    <ManyOptions />
  </Select>
);
Searchable.parameters = {
  docs: {
    description: {
      story:
        'With `searchable`, the open list starts with a search field that filters the items by their text, or by `textValue` when given, with a button to clear it. Typing on the closed select starts a search, Enter picks the first match, and the arrow keys move between the search and the items.',
    },
  },
};

export const SearchableGroups: StoryFn<SelectProps> = (args) => (
  <Select aria-label="Entry point" searchable css={{ maxWidth: 280 }} {...args}>
    <SelectGroup>
      <SelectLabel>Public</SelectLabel>
      <SelectItem value="web">web</SelectItem>
      <SelectItem value="websecure">websecure</SelectItem>
    </SelectGroup>
    <SelectSeparator />
    <SelectGroup>
      <SelectLabel>Internal</SelectLabel>
      <SelectItem value="metrics">metrics</SelectItem>
      <SelectItem value="traefik">traefik</SelectItem>
    </SelectGroup>
  </Select>
);
SearchableGroups.parameters = {
  docs: {
    description: { story: 'While searching, groups without a match and separators are hidden.' },
  },
};

const APPLICATIONS = [
  'Billing',
  'Catalog',
  'Checkout',
  'Inventory',
  'Notifications',
  'Orders',
  'Payments',
  'Search',
  'Shipping',
  'Users',
].map((name, index) => ({ id: `app-${index + 1}`, name }));

type Application = (typeof APPLICATIONS)[number];

const fetchApplications = (search: string) =>
  new Promise<Application[]>((resolve) =>
    setTimeout(
      () =>
        resolve(
          APPLICATIONS.filter((app) => app.name.toLowerCase().includes(search.toLowerCase())),
        ),
      500,
    ),
  );

export const ServerSearch: StoryFn<SelectProps> = (args) => {
  const [value, setValue] = React.useState('');
  const [search, setSearch] = React.useState('');
  const [results, setResults] = React.useState<Application[]>([]);
  const [loading, setLoading] = React.useState(true);
  const selectedRef = React.useRef<Application | undefined>(undefined);

  React.useEffect(() => {
    let current = true;
    fetchApplications(search).then((applications) => {
      if (!current) return;
      setResults(applications);
      setLoading(false);
    });
    return () => {
      current = false;
    };
  }, [search]);

  const selected = results.find((app) => app.id === value) ?? selectedRef.current;
  selectedRef.current = selected;
  const items =
    selected && !results.some((app) => app.id === selected.id) ? [selected, ...results] : results;

  return (
    <Select
      aria-label="Application"
      placeholder="Pick an application"
      searchable
      filter={false}
      loading={loading}
      value={value}
      onValueChange={setValue}
      onSearchChange={(next) => {
        setSearch(next);
        setLoading(true);
      }}
      css={{ maxWidth: 280 }}
      {...args}
    >
      {items.map((app) => (
        <SelectItem key={app.id} value={app.id}>
          {app.name}
        </SelectItem>
      ))}
    </Select>
  );
};
ServerSearch.parameters = {
  docs: {
    description: {
      story:
        'With `filter={false}`, the app searches: `onSearchChange` gives the typed text once typing pauses for `searchDelay` (300ms by default), and the app renders the results and sets `loading`. Keep the selected item among the items, so the select can show and submit it.',
    },
  },
};

export default Component;
