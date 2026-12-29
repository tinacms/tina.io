import type { Template } from 'tinacms';
import { visualTemplates } from './visuals/visuals.template';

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
    { name: 'image', label: 'Image', type: 'image' },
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
      band: 'white',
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
      name: 'visuals',
      label: 'Charts',
      type: 'object',
      list: true,
      ui: { visualSelector: true, max: 2 },
      templates: visualTemplates,
    },
    {
      name: 'whoCounted',
      label: 'Who’s counted',
      type: 'string',
      description:
        'Shown with the chart. Name the people or sites behind the number, so nobody takes it for the Tina team’s own activity.',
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
    {
      name: 'band',
      label: 'Background',
      type: 'string',
      options: [
        { value: 'white', label: 'White' },
        { value: 'seafoam', label: 'Seafoam' },
        { value: 'night', label: 'Dark' },
      ],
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
