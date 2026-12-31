import type { Template, TinaField } from 'tinacms';
import { TINA_CLIPS } from '@/component/ui/tina/TinaClip';
import { parseNumbers } from './format';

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

const twoJars: Template = {
  name: 'twoJars',
  label: 'Two jars (then and now)',
  fields: [
    takeaway,
    number('perLlama', 'One llama is'),
    text('beforeName', 'Before is called'),
    text('afterName', 'After is called'),
    text('what', 'What the llamas stand for', 'Like “commits”.'),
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
        number('rank', 'Rank', 'Only if it isn’t its place in this list.'),
        text('note', 'Note', 'A line under it in the list.'),
      ],
    },
  ],
};

const chorus: Template = {
  name: 'chorus',
  label: '100 llamas saying hello',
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
      fields: [
        text('label', 'Label', 'Short, like Mar.'),
        text('name', 'Full name', 'Like March.'),
        number('value', 'Value'),
      ],
    },
    text('pickPrompt', 'Prompt', 'Tells people they can pick a point.'),
    text('appsTitle', 'Bubbles title'),
    {
      name: 'apps',
      label: 'Bubbles',
      description: 'What each point is made of. Four at most.',
      type: 'object',
      list: true,
      ui: { max: 4, itemProps: (item) => ({ label: item?.app }) },
      fields: [
        text('app', 'App', 'Its logo is used if we have one.'),
        text(
          'shares',
          'Share at each point',
          'One number per point, separated by commas. At each point the bubbles add up to 100.',
        ),
      ],
    },
  ],
};

const crossover: Template = {
  name: 'crossover',
  label: 'Crossover (two lines)',
  fields: [
    { ...takeaway, description: 'The title of the table under the chart.' },
    unit,
    text('leadName', 'Main line is', 'Its logo is used if we have one.'),
    text('compareName', 'Other line is'),
    {
      name: 'points',
      label: 'Points',
      type: 'object',
      list: true,
      ui: { itemProps: labelOf },
      fields: [
        text('label', 'Label'),
        number('value', 'Main line'),
        number('compareValue', 'Other line'),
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

const race: Template = {
  name: 'race',
  label: 'Race (before and after)',
  fields: [
    text('title', 'Title over the track'),
    takeaway,
    unit,
    text('beforeName', 'Before is called'),
    text('afterName', 'After is called'),
    {
      name: 'rows',
      label: 'Racers, one lane each',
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
    number('down', 'On the ground', 'Both have to add up to 100.'),
    text('downLabel', 'On the ground, label', 'Follows the number.'),
    text('downSticker', 'On the ground, sticker', 'Short, like “(free!)”.'),
    text('downNote', 'On the ground, second line'),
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
              parseNumbers(value).length === 24
                ? undefined
                : 'Needs 24 numbers',
          },
        },
        { name: 'weekend', label: 'Weekend', type: 'boolean' },
      ],
    },
  ],
};

const toScale: Template = {
  name: 'toScale',
  label: 'A desktop and a phone to scale, then a closer look at the phone',
  fields: [
    number('desktop', 'Desktop'),
    number('phone', 'Phone', 'With the desktop it has to add up to 100.'),
    text('phoneLabel', 'Phone label', 'Follows the number.'),
    text('phoneNote', 'Phone, second line'),
    text(
      'notification',
      'Notification',
      'Drops down on the phone once it’s up close.',
    ),
  ],
};

export const sceneTemplates: Template[] = [
  twoJars,
  planet,
  chorus,
  climb,
  crossover,
  race,
  liftOff,
  week,
  toScale,
];
