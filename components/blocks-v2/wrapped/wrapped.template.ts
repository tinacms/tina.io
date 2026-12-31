import type { Template, TinaField } from 'tinacms';
import { TINA_CLIPS } from '@/component/ui/tina/TinaClip';
import { formatValue } from './format';
import { HERD_SHAPES } from './herd/shapes';
import { sceneTemplates } from './scenes.template';

const required = (message: string) => (value?: string) =>
  value?.trim() ? undefined : message;

/** The words every stat has, wherever it lives. */
const statFields: TinaField[] = [
  {
    name: 'stat',
    label: 'Stat',
    type: 'string',
    description: 'One number, like 375,610 or 86%. Round it.',
    ui: { validate: required('Add the number') },
  },
  {
    name: 'meaning',
    label: 'What it means',
    type: 'string',
    description:
      'Finishes the sentence the number starts. Put a word in [square brackets] to draw it as the TinaCMS edit button.',
    ui: { validate: required('Say what the number means') },
  },
  {
    name: 'detail',
    label: 'Detail',
    type: 'string',
    description: 'One or two short sentences.',
    ui: { component: 'textarea' },
  },
];
const whoFields: TinaField[] = [
  {
    name: 'source',
    label: 'Source',
    type: 'string',
    description: 'Its logo starts the line under the picture.',
    options: ['GitHub', 'PostHog'],
  },
  {
    name: 'whoCounted',
    label: 'Who’s counted',
    type: 'string',
    description:
      'Ends the source line. Name the people or sites behind the number, and who is left out, like the SSW Consulting Team.',
    ui: {
      component: 'textarea',
      validate: required('Say who the number counts'),
    },
  },
  {
    name: 'period',
    label: 'Period',
    type: 'string',
    description:
      'The dates the number covers, with weekdays, like Mon 9 Mar to Mon 28 Dec 2026.',
  },
  {
    name: 'articleUrl',
    label: 'Where the article explains it',
    type: 'string',
    description:
      'The article’s path and the heading to land on, like /blog/post#heading.',
  },
];

export const wrappedHeroTemplate: Template = {
  name: 'wrappedHero',
  label: 'Wrapped: Opening',
  fields: [
    {
      name: 'title',
      label: 'Title',
      type: 'string',
      description: 'The page’s h1.',
    },
    {
      name: 'opening',
      label: 'Opening line',
      type: 'string',
      ui: { component: 'textarea' },
    },
    {
      name: 'whoCounted',
      label: 'Who the numbers count',
      type: 'string',
      ui: { component: 'textarea' },
    },
    {
      name: 'word',
      label: 'Spelled in llamas',
      type: 'string',
      description: 'Short, like the year.',
    },
    { name: 'llamaNote', label: 'What a llama is', type: 'string' },
    {
      name: 'firstStat',
      label: 'First stat',
      type: 'object',
      description:
        'The same llamas fall down the page, land as this number, then sort themselves into months.',
      fields: [
        ...statFields,
        {
          name: 'takeaway',
          label: 'Takeaway',
          type: 'string',
          description: 'Shown over the months, once the llamas have sorted.',
        },
        {
          name: 'quietest',
          label: 'Quietest month',
          type: 'string',
          description: 'Follows the lowest number, which comes from Months.',
        },
        {
          name: 'busiest',
          label: 'Busiest month',
          type: 'string',
          description: 'Follows the highest number, which comes from Months.',
        },
        {
          name: 'perLlama',
          label: 'One llama is',
          type: 'number',
          description: 'How many commits each llama stands for.',
        },
        {
          name: 'months',
          label: 'Months',
          type: 'object',
          list: true,
          ui: {
            itemProps: (item) => ({ label: `${item?.label}: ${item?.perDay}` }),
          },
          fields: [
            { name: 'label', label: 'Label', type: 'string' },
            { name: 'days', label: 'Days counted', type: 'number' },
            { name: 'perDay', label: 'Average per day', type: 'number' },
          ],
        },
        ...whoFields,
      ],
    },
  ],
};

export const wrappedStatTemplate: Template = {
  name: 'wrappedStat',
  label: 'Wrapped: Stat',
  ui: {
    itemProps: (item) => ({
      label: `${item?.stat ?? 'Stat'} ${item?.meaning ?? ''}`,
    }),
    defaultItem: {
      stat: '86%',
      meaning: 'of live TinaCMS sites run on TinaCloud',
      whoCounted:
        'People building and editing sites with TinaCMS. Our own sites are left out.',
    },
  },
  fields: [
    ...statFields,
    {
      name: 'scene',
      label: 'Scene',
      type: 'object',
      list: true,
      description: 'The picture that fills the screen. Pick one per stat.',
      ui: { visualSelector: true, max: 1 },
      templates: sceneTemplates,
    },
    ...whoFields,
  ],
};

export const wrappedCardsTemplate: Template = {
  name: 'wrappedCards',
  label: 'Wrapped: Llama cards',
  fields: [
    { name: 'title', label: 'Title', type: 'string' },
    { name: 'opening', label: 'Opening line', type: 'string' },
    {
      name: 'cards',
      label: 'Cards',
      type: 'object',
      list: true,
      description: 'Five fit side by side.',
      ui: { itemProps: (item) => ({ label: item?.stat }) },
      fields: [
        { name: 'stat', label: 'Stat', type: 'string' },
        {
          name: 'meaning',
          label: 'What it means',
          type: 'string',
          ui: { component: 'textarea' },
        },
        {
          name: 'clip',
          label: 'What the llama does',
          type: 'string',
          options: [...TINA_CLIPS],
        },
        {
          name: 'workings',
          label: 'The maths, on the back',
          type: 'object',
          list: true,
          ui: { itemProps: (item) => ({ label: item?.label }) },
          fields: [
            { name: 'label', label: 'Line', type: 'string' },
            { name: 'value', label: 'Value', type: 'string' },
          ],
        },
        { name: 'linkText', label: 'Link text', type: 'string' },
        {
          name: 'linkUrl',
          label: 'Link URL',
          type: 'string',
          description: 'Where the article shows the full maths and its source.',
        },
      ],
    },
  ],
};

export const wrappedThanksTemplate: Template = {
  name: 'wrappedThanks',
  label: 'Wrapped: Thank you',
  fields: [
    {
      name: 'opening',
      label: 'Opening words',
      type: 'string',
      description: 'Each total finishes this, like “Thanks for all”.',
    },
    {
      name: 'totals',
      label: 'Totals',
      type: 'object',
      list: true,
      description:
        'Shown one after another. The first is the one people see most.',
      ui: {
        itemProps: (item) => ({
          label: `${formatValue(item?.value)} ${item?.what ?? ''}`,
        }),
      },
      fields: [
        { name: 'value', label: 'Total', type: 'number' },
        {
          name: 'what',
          label: 'Of what',
          type: 'string',
          description: 'One word, like commits.',
        },
        {
          name: 'shape',
          label: 'What the llamas make',
          type: 'string',
          options: [...HERD_SHAPES],
        },
      ],
    },
    {
      name: 'message',
      label: 'Thank you',
      type: 'string',
      description: 'Short, and meant.',
      ui: { component: 'textarea' },
    },
    { name: 'linkIntro', label: 'Line over the button', type: 'string' },
    { name: 'linkText', label: 'Button text', type: 'string' },
    { name: 'linkUrl', label: 'Button URL', type: 'string' },
  ],
};

export const wrappedTemplates = [
  wrappedHeroTemplate,
  wrappedStatTemplate,
  wrappedCardsTemplate,
  wrappedThanksTemplate,
];
