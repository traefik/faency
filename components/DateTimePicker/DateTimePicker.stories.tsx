// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import { format } from 'date-fns';
import React, { useState } from 'react';

import { Box } from '../Box';
import { Flex } from '../Flex';
import { H3 } from '../Heading';
import { Label } from '../Label';
import { Text } from '../Text';
import { DateTimePicker, DateTimePickerProps } from './DateTimePicker';

type DateTimePickerStoryArgs = DateTimePickerProps & {
  calendarMode?: 'fluid' | 'static';
  minDate?: Date;
};

const Component: Meta<DateTimePickerStoryArgs> = {
  title: 'Components/DateTimePicker',
  component: DateTimePicker,
  argTypes: {
    calendarMode: {
      control: 'inline-radio',
      options: ['fluid', 'static'],
    },
    minDate: {
      control: 'date',
    },
    showDatePresets: {
      control: 'boolean',
    },
    showTimePicker: {
      control: 'boolean',
    },
  },
};

const DateTimePickerTemplate: StoryFn<DateTimePickerStoryArgs> = ({
  calendarMode,
  minDate: minDateArg,
  ...args
}) => {
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [minDate] = useState(() => new Date(minDateArg || Date.now()));

  return (
    <Flex direction="column" gap={3}>
      <DateTimePicker
        {...args}
        dates={{ minDate }}
        calendar={{ mode: calendarMode, startDay: 1 }}
        onDatesChange={setSelectedDates}
        selectedDates={selectedDates}
      />
      <Flex direction="column" css={{ gap: '2px' }}>
        <Label htmlFor="selected-dates">Selected date:</Label>
        <Text id="selected-dates">
          {selectedDates.length
            ? selectedDates.map((date) => date.toISOString()).join(', ')
            : 'None.'}
        </Text>
      </Flex>
    </Flex>
  );
};

export const Base: StoryFn<DateTimePickerStoryArgs> = DateTimePickerTemplate.bind({});

Base.args = {
  calendarMode: 'static',
  minDate: new Date(),
  showDatePresets: false,
  showTimePicker: false,
};

export const WithDatePresets: StoryFn<DateTimePickerStoryArgs> = DateTimePickerTemplate.bind({});

WithDatePresets.args = {
  calendarMode: 'static',
  minDate: new Date(),
  showDatePresets: true,
  showTimePicker: false,
};

export const WithTimePicker: StoryFn<DateTimePickerStoryArgs> = DateTimePickerTemplate.bind({});

WithTimePicker.args = {
  calendarMode: 'static',
  minDate: new Date(),
  showDatePresets: false,
  showTimePicker: true,
};

const SelectedDates = ({ dates }: { dates: Date[] }) => (
  <Text size={2} variant="subtle" css={{ marginTop: '16px' }}>
    Selected: {dates.length ? dates.map((d) => format(d, 'yyyy-MM-dd HH:mm')).join(', ') : 'none'}
  </Text>
);

export const CustomLabels: StoryFn = () => {
  const [dates, setDates] = useState<Date[]>([]);

  return (
    <Box css={{ width: 400 }}>
      <DateTimePicker
        labels={{
          nextMonth: 'Go to next month',
          nextYear: 'Go to next year',
          nextYears: 'Go to next years',
          previousMonth: 'Go to previous month',
          previousYear: 'Go to previous year',
          previousYears: 'Go to previous years',
        }}
        calendar={{ startDay: 1 }}
        onDatesChange={setDates}
        selectedDates={dates}
      />
      <SelectedDates dates={dates} />
    </Box>
  );
};

const ModeExample = ({
  mode,
}: {
  mode: NonNullable<NonNullable<DateTimePickerProps['dates']>['mode']>;
}) => {
  const [dates, setDates] = useState<Date[]>([]);

  return (
    <Box css={{ width: 400 }}>
      <H3 css={{ marginBottom: '16px' }}>{mode}</H3>
      <DateTimePicker
        calendar={{ startDay: 1 }}
        dates={{ mode }}
        onDatesChange={setDates}
        selectedDates={dates}
      />
      <SelectedDates dates={dates} />
    </Box>
  );
};

export const SelectionModes: StoryFn = () => (
  <Flex gap={6} wrap="wrap">
    <ModeExample mode="single" />
    <ModeExample mode="multiple" />
    <ModeExample mode="range" />
  </Flex>
);

export default Component;
