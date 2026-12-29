import type { Template, TinaField } from 'tinacms';
import { TINA_CLIPS } from '@/component/ui/tina/TinaClip';
import { parseHours } from './format';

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

const text = (
  name: string,
  label: string,
  description?: string,
): TinaField => ({
  name,
  label,
  type: 'string',
  description,
});

const number = (
  name: string,
  label: string,
  description?: string,
): TinaField => ({ name, label, type: 'number', description });

const labelOf = (item) => ({
  label: [item?.label, item?.value ?? item?.perDay]
    .filter((part) => part != null)
    .join(': '),
});

const commitDots: Template = {
  name: 'commitDots',
  label: 'The number breaks into months (dots)',
  fields: [
    takeaway,
    number('perDot', 'One dot is', 'How many commits each dot stands for.'),
    {
      name: 'months',
      label: 'Months',
      type: 'object',
      list: true,
      ui: { itemProps: labelOf },
      fields: [
        text('label', 'Label'),
        number('days', 'Days counted'),
        number('perDay', 'Average per day'),
        {
          name: 'highlight',
          label: 'Highlight',
          type: 'boolean',
          description: 'Draws the month in full orange and prints its value.',
        },
      ],
    },
  ],
};

const twoJars: Template = {
  name: 'twoJars',
  label: 'Two jars (then and now)',
  fields: [
    takeaway,
    number('perDot', 'One ball is'),
    text('beforeName', 'Before is called'),
    text('afterName', 'After is called'),
    text('what', 'What the balls are', 'Like “commits”.'),
    number('before', 'Before'),
    number('after', 'After'),
    text('secondWhat', 'Second count', 'Printed under the jars.'),
    number('secondBefore', 'Second count before'),
    number('secondAfter', 'Second count after'),
  ],
};

const planet: Template = {
  name: 'planet',
  label: 'Planet with countries around it',
  fields: [
    takeaway,
    unit,
    {
      name: 'places',
      label: 'Places, biggest first',
      type: 'object',
      list: true,
      ui: { itemProps: (item) => ({ label: item?.country }) },
      fields: [
        text('country', 'Country'),
        text('city', 'Top city'),
        number('value', 'Value'),
        number('latitude', 'City latitude'),
        number('longitude', 'City longitude'),
        {
          name: 'clip',
          label: 'What Tina does there',
          type: 'string',
          options: [...TINA_CLIPS],
        },
      ],
    },
  ],
};

const helloWall: Template = {
  name: 'helloWall',
  label: '100 people saying hello',
  fields: [
    text('mainGreeting', 'Main greeting'),
    text('mainLanguage', 'Main language'),
    number('mainCount', 'How many in 100 speak it'),
    {
      name: 'languages',
      label: 'The other languages',
      type: 'object',
      list: true,
      description: 'With the main language these have to add up to 100.',
      ui: {
        itemProps: (item) => ({ label: `${item?.language}: ${item?.count}` }),
      },
      fields: [
        text('language', 'Language'),
        number('count', 'How many in 100'),
        text('greetings', 'Greeting', 'Separate several with commas.'),
      ],
    },
  ],
};

const climb: Template = {
  name: 'climb',
  label: 'Climb (one line, edge to edge)',
  fields: [
    takeaway,
    unit,
    {
      name: 'points',
      label: 'Points',
      type: 'object',
      list: true,
      ui: { itemProps: labelOf },
      fields: [text('label', 'Label'), number('value', 'Value')],
    },
    text('appsTitle', 'What it is made of, title'),
    text('beforeName', 'First period'),
    text('afterName', 'Second period'),
    {
      name: 'apps',
      label: 'What it is made of',
      description: 'Each period has to add up to 100. Three at most.',
      type: 'object',
      list: true,
      ui: { max: 3, itemProps: (item) => ({ label: item?.app }) },
      fields: [
        text('app', 'App'),
        number('before', 'First period'),
        number('after', 'Second period'),
      ],
    },
  ],
};

const takeover: Template = {
  name: 'takeover',
  label: 'Takeover (scroll through the year)',
  fields: [
    takeaway,
    unit,
    text('leadName', 'Growing side'),
    text('compareName', 'Shrinking side'),
    {
      name: 'points',
      label: 'Points',
      type: 'object',
      list: true,
      ui: { itemProps: labelOf },
      fields: [
        text('label', 'Label'),
        number('value', 'Growing side'),
        number('compareValue', 'Shrinking side'),
      ],
    },
    {
      name: 'events',
      label: 'What happened',
      type: 'object',
      list: true,
      ui: { itemProps: (item) => ({ label: item?.text }) },
      fields: [
        text('at', 'At', 'The label of the point it happened at, like Jul.'),
        text('text', 'What happened'),
      ],
    },
  ],
};

const closingGap: Template = {
  name: 'closingGap',
  label: 'Closing gap (lines that pivot)',
  fields: [
    takeaway,
    unit,
    text('beforeName', 'Before is called'),
    text('afterName', 'After is called'),
    {
      name: 'rows',
      label: 'Lines',
      type: 'object',
      list: true,
      ui: { itemProps: (item) => ({ label: item?.label }) },
      fields: [
        text('label', 'Label'),
        number('before', 'Before'),
        number('after', 'After'),
        { name: 'highlight', label: 'Highlight', type: 'boolean' },
      ],
    },
  ],
};

const liftOff: Template = {
  name: 'liftOff',
  label: '100 sites, in the cloud or on the ground',
  fields: [
    number('up', 'In the cloud'),
    text('upLabel', 'In the cloud, label'),
    number('down', 'On the ground', 'Both have to add up to 100.'),
    text('downLabel', 'On the ground, label'),
  ],
};

const week: Template = {
  name: 'week',
  label: 'The week, hour by hour',
  fields: [
    takeaway,
    {
      name: 'days',
      label: 'Days',
      type: 'object',
      list: true,
      ui: { itemProps: (item) => ({ label: item?.label }) },
      fields: [
        text('label', 'Label'),
        {
          name: 'hours',
          label: 'Edits in each hour',
          type: 'string',
          description: '24 numbers from midnight, separated by commas.',
          ui: {
            component: 'textarea',
            validate: (value?: string) =>
              parseHours(value).length === 24 ? undefined : 'Needs 24 numbers',
          },
        },
        { name: 'weekend', label: 'Weekend', type: 'boolean' },
      ],
    },
  ],
};

const toScale: Template = {
  name: 'toScale',
  label: 'A desktop and a phone, drawn to scale',
  fields: [
    number('desktop', 'Desktop'),
    number('phone', 'Phone', 'With the desktop it has to add up to 100.'),
    text('phoneLabel', 'Phone label'),
    text('scaleNote', 'Note about the scale'),
  ],
};

export const sceneTemplates: Template[] = [
  commitDots,
  twoJars,
  planet,
  helloWall,
  climb,
  takeover,
  closingGap,
  liftOff,
  week,
  toScale,
];
