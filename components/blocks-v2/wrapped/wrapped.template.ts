import type { Template } from 'tinacms';
import { sceneTemplates } from './scenes.template';

const required = (message: string) => (value?: string) =>
  value?.trim() ? undefined : message;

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
      name: 'dots',
      label: 'Spelled in dots',
      type: 'string',
      description: 'Short, like the year.',
    },
    {
      name: 'dotCount',
      label: 'How many dots',
      type: 'number',
      description: 'Commits this year ÷ 100, to match the first stat.',
    },
    { name: 'dotNote', label: 'What a dot is', type: 'string' },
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
      meaning: 'of live Tina sites run on TinaCloud',
      whoCounted:
        'People building and editing sites with Tina. The Tina team’s own sites are left out.',
    },
  },
  fields: [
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
      description: 'Finishes the sentence the number starts.',
      ui: { validate: required('Say what the number means') },
    },
    {
      name: 'detail',
      label: 'Detail',
      type: 'string',
      description: 'One or two short sentences.',
      ui: { component: 'textarea' },
    },
    {
      name: 'scene',
      label: 'Scene',
      type: 'object',
      list: true,
      description: 'The picture that fills the screen. Pick one per stat.',
      ui: { visualSelector: true, max: 1 },
      templates: sceneTemplates,
    },
    {
      name: 'whoCounted',
      label: 'Who’s counted',
      type: 'string',
      description:
        'Shown under the picture. Name the people or sites behind the number, so nobody takes it for the Tina team’s own activity.',
      ui: {
        component: 'textarea',
        validate: required('Say who the number counts'),
      },
    },
    {
      name: 'period',
      label: 'Period',
      type: 'string',
      description: 'The dates the number covers.',
    },
  ],
};

export const wrappedMethodTemplate: Template = {
  name: 'wrappedMethod',
  label: 'Wrapped: How we counted',
  fields: [
    { name: 'title', label: 'Title', type: 'string' },
    {
      name: 'notes',
      label: 'Notes',
      type: 'object',
      list: true,
      ui: { itemProps: (item) => ({ label: item?.term }) },
      fields: [
        { name: 'term', label: 'Term', type: 'string' },
        {
          name: 'meaning',
          label: 'Meaning',
          type: 'string',
          ui: { component: 'textarea' },
        },
      ],
    },
    { name: 'linkText', label: 'Link text', type: 'string' },
    { name: 'linkUrl', label: 'Link URL', type: 'string' },
  ],
};

export const wrappedTemplates = [
  wrappedHeroTemplate,
  wrappedStatTemplate,
  wrappedMethodTemplate,
];
