import type { Template } from 'tinacms';

type Fields = Template['fields'];

const heading: Fields = [
  {
    name: 'title',
    label: 'Title',
    type: 'string',
    description: 'What the chart shows, e.g. "Commits a day in each month"',
  },
  {
    name: 'subtitle',
    label: 'Who, what and when',
    type: 'string',
    description:
      'Optional. Who or what is counted, if the text beside the chart doesn’t say',
  },
  {
    name: 'unit',
    label: 'Unit',
    type: 'string',
    description: 'Goes straight after every number, e.g. %',
  },
];

const names = (second: string): Fields => [
  { name: 'valueName', label: 'Name of the orange numbers', type: 'string' },
  {
    name: 'compareName',
    label: 'Name of the blue numbers',
    type: 'string',
    description: `Fill this in to draw a second ${second} to compare with`,
  },
];

const numbers: Fields = [
  { name: 'label', label: 'Label', type: 'string' },
  { name: 'value', label: 'Orange number', type: 'number' },
  { name: 'compareValue', label: 'Blue number', type: 'number' },
];

const itemProps = (item) => ({
  label: `${item?.label || 'New'}: ${item?.value ?? ''}`,
});

export const barChartTemplate: Template = {
  name: 'BarChart',
  label: 'Bar Chart',
  fields: [
    ...heading,
    ...names('bar'),
    {
      name: 'extraName',
      label: 'Name of the table-only numbers',
      type: 'string',
      description:
        'Fill this in to add a “Show the numbers” table with one more column, e.g. the totals behind an average',
    },
    {
      name: 'rows',
      label: 'Rows',
      type: 'object',
      list: true,
      ui: { itemProps },
      fields: [
        ...numbers,
        {
          name: 'highlight',
          label: 'Highlight',
          type: 'boolean',
          description:
            'Keeps this bar orange and turns the ones without it grey',
        },
        { name: 'extra', label: 'Table-only number', type: 'number' },
      ],
    },
  ],
};

export const lineChartTemplate: Template = {
  name: 'LineChart',
  label: 'Line Chart',
  fields: [
    ...heading,
    ...names('line'),
    {
      name: 'points',
      label: 'Points',
      type: 'object',
      list: true,
      description: 'In order, from left to right',
      ui: { itemProps },
      fields: numbers,
    },
  ],
};
