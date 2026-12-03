// @ts-expect-error - cannot use "moduleResolution": "bundler" yet.
import { Meta, StoryFn } from '@storybook/react-vite';
import React, { useState } from 'react';

import { FIELD_STORY_ARG_TYPES, FieldStoryArgs } from '../../utils/fieldStoryArgs';
import { Field } from '../Field';
import { Flex } from '../Flex';
import { Label } from '../Label';
import { Text } from '../Text';
import { DateTimePickerInput } from './DateTimePickerInput';

const Component: Meta<typeof DateTimePickerInput> = {
  title: 'Components/DateTimePickerInput',
  component: DateTimePickerInput,
  argTypes: {
    pickerPlacement: {
      control: 'inline-radio',
      options: [
        'top-start',
        'right-start',
        'bottom-start',
        'left-start',
        'top',
        'right',
        'bottom',
        'left',
        'top-end',
        'right-end',
        'bottom-end',
        'left-end',
      ],
    },
    showDatePresets: {
      control: 'boolean',
    },
    showTimePicker: {
      control: 'boolean',
    },
  },
};

const DateTimePickerTemplate: StoryFn<typeof DateTimePickerInput> = (args) => {
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [minDate] = useState(() => new Date());

  return (
    <form>
      <Flex direction="column" gap={3}>
        <DateTimePickerInput
          {...args}
          calendar={{ startDay: 1 }}
          dates={{ minDate }}
          inputCSS={{ width: '100%' }}
          onChange={setSelectedDates}
        />
        <Flex direction="column" css={{ gap: '2px' }}>
          <Label htmlFor="selected-dates">Selected date:</Label>
          <Text id="selected-dates">
            {selectedDates.length
              ? selectedDates
                  .map((date) => (!isNaN(date.getTime()) ? date.toISOString() : 'Invalid date'))
                  .join(', ')
              : 'None.'}
          </Text>
        </Flex>
      </Flex>
    </form>
  );
};

export const Base: StoryFn<typeof DateTimePickerInput> = DateTimePickerTemplate.bind({});

Base.args = {
  showDatePresets: true,
  showTimePicker: true,
  labels: {
    dialog: 'Pick a start date',
    nextMonth: 'Go to next month',
    previousMonth: 'Go to previous month',
  },
};

export const WithField: StoryFn<
  React.ComponentProps<typeof DateTimePickerInput> & FieldStoryArgs
> = ({ label, description, error, ...args }) => {
  const [minDate] = useState(() => new Date());

  return (
    <Field label={label} description={description} error={error}>
      <DateTimePickerInput
        {...args}
        calendar={{ startDay: 1 }}
        dates={{ minDate }}
        inputCSS={{ width: '100%' }}
      />
    </Field>
  );
};
WithField.args = {
  label: 'Start date',
  description: 'Use Field to give the date picker a label, a description and an error.',
  error: 'Select a start date.',
};
WithField.argTypes = FIELD_STORY_ARG_TYPES;

export const UnavailableDate: StoryFn = () => {
  const [minDate] = useState(() => new Date());
  const [rejected, setRejected] = useState(false);

  return (
    <Field
      label="Start date"
      description="Type a date before today, or a time outside 9:00 to 18:00, to see the error."
      error={rejected ? 'Pick a date from today on, between 9:00 and 18:00.' : undefined}
    >
      <DateTimePickerInput
        showTimePicker
        time={{ minTime: { h: 9, m: 0 }, maxTime: { h: 18, m: 0 } }}
        calendar={{ startDay: 1 }}
        dates={{ minDate }}
        inputCSS={{ width: '100%' }}
        onChange={(_dates, { rejected: isRejected }) => setRejected(isRejected)}
      />
    </Field>
  );
};

export default Component;
