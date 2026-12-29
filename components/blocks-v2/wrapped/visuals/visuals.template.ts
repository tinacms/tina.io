import type { Template, TinaField } from 'tinacms';

const takeaway: TinaField = {
  name: 'takeaway',
  label: 'Takeaway',
  type: 'string',
  description:
    'The sentence the reader should leave with, like “Tuesday is the busiest day”. Not a description of the axes.',
};

const unit: TinaField = {
  name: 'unit',
  label: 'Unit',
  type: 'string',
  description: 'Written straight after each number. Usually % or empty.',
};

const labelOf = (item) => ({
  label: [item?.label, item?.value].filter((part) => part != null).join(': '),
});

const columns: Template = {
  name: 'columns',
  label: 'Columns (days or months)',
  fields: [
    takeaway,
    unit,
    {
      name: 'columns',
      label: 'Columns',
      type: 'object',
      list: true,
      ui: { itemProps: labelOf },
      fields: [
        { name: 'label', label: 'Label', type: 'string' },
        { name: 'value', label: 'Value', type: 'number' },
        {
          name: 'highlight',
          label: 'Highlight',
          type: 'boolean',
          description: 'Draws the column in orange and prints its value.',
        },
      ],
    },
  ],
};

const trend: Template = {
  name: 'trend',
  label: 'Trend line (change over time)',
  fields: [
    takeaway,
    unit,
    { name: 'leadName', label: 'Main line name', type: 'string' },
    {
      name: 'compareName',
      label: 'Second line name',
      type: 'string',
      description: 'Leave empty to draw one line.',
    },
    {
      name: 'points',
      label: 'Points',
      type: 'object',
      list: true,
      ui: { itemProps: labelOf },
      fields: [
        { name: 'label', label: 'Label', type: 'string' },
        { name: 'value', label: 'Main line value', type: 'number' },
        { name: 'compareValue', label: 'Second line value', type: 'number' },
      ],
    },
    {
      name: 'events',
      label: 'Events on the line',
      type: 'object',
      list: true,
      ui: { max: 2, itemProps: (item) => ({ label: item?.text }) },
      fields: [
        {
          name: 'at',
          label: 'At',
          type: 'string',
          description: 'The label of the point it happened at, like Jul.',
        },
        { name: 'text', label: 'What happened', type: 'string' },
      ],
    },
  ],
};

const beforeAfter: Template = {
  name: 'beforeAfter',
  label: 'Before and after',
  fields: [
    takeaway,
    unit,
    { name: 'beforeName', label: 'Before is called', type: 'string' },
    { name: 'afterName', label: 'After is called', type: 'string' },
    {
      name: 'separateScales',
      label: 'Give each row its own scale',
      type: 'boolean',
      description: 'For rows that count different things.',
    },
    {
      name: 'rows',
      label: 'Rows',
      type: 'object',
      list: true,
      ui: { itemProps: (item) => ({ label: item?.label }) },
      fields: [
        { name: 'label', label: 'Label', type: 'string' },
        { name: 'before', label: 'Before', type: 'number' },
        { name: 'after', label: 'After', type: 'number' },
        { name: 'highlight', label: 'Highlight the change', type: 'boolean' },
      ],
    },
  ],
};

const ranking: Template = {
  name: 'ranking',
  label: 'Ranking',
  fields: [
    takeaway,
    unit,
    {
      name: 'ranks',
      label: 'Ranks',
      type: 'object',
      list: true,
      ui: { itemProps: labelOf },
      fields: [
        { name: 'label', label: 'Label', type: 'string' },
        { name: 'value', label: 'Value', type: 'number' },
      ],
    },
  ],
};

const outOfHundred: Template = {
  name: 'outOfHundred',
  label: 'Out of 100',
  fields: [
    takeaway,
    {
      name: 'groups',
      label: 'Groups',
      type: 'object',
      list: true,
      description: 'The values have to add up to 100.',
      ui: {
        itemProps: labelOf,
        validate: (groups: any) => {
          const total = (groups ?? []).reduce(
            (sum, group) => sum + (Number(group?.value) || 0),
            0,
          );
          if (groups?.length && total !== 100) {
            return `These add up to ${total}, not 100`;
          }
        },
      },
      fields: [
        { name: 'label', label: 'Label', type: 'string' },
        { name: 'value', label: 'How many in 100', type: 'number' },
        {
          name: 'colour',
          label: 'Colour',
          type: 'string',
          options: [
            { value: 'lead', label: 'Orange (the point)' },
            { value: 'compare', label: 'Blue (compared with it)' },
            { value: 'context', label: 'Grey (everything else)' },
          ],
        },
        {
          name: 'icon',
          label: 'Drawn as',
          type: 'string',
          options: [
            { value: 'dot', label: 'Dots' },
            { value: 'desktop', label: 'Desktops' },
            { value: 'phone', label: 'Phones' },
          ],
        },
      ],
    },
  ],
};

const globe: Template = {
  name: 'globe',
  label: 'Globe with a country list',
  fields: [
    takeaway,
    unit,
    {
      name: 'places',
      label: 'Places',
      type: 'object',
      list: true,
      ui: { itemProps: (item) => ({ label: item?.country }) },
      fields: [
        { name: 'country', label: 'Country', type: 'string' },
        { name: 'city', label: 'Top city', type: 'string' },
        { name: 'value', label: 'Value', type: 'number' },
        { name: 'latitude', label: 'City latitude', type: 'number' },
        { name: 'longitude', label: 'City longitude', type: 'number' },
      ],
    },
  ],
};

export const visualTemplates: Template[] = [
  columns,
  trend,
  beforeAfter,
  ranking,
  outOfHundred,
  globe,
];
