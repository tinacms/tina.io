import type { Template } from 'tinacms';

export const statsTemplate: Template = {
  label: 'Live Stats',
  name: 'stats',
  ui: {
    previewSrc: '/img/blocks/stats.png',
    defaultItem: {
      title: 'TinaCMS by the numbers',
    },
  },
  fields: [
    {
      name: 'title',
      label: 'Title',
      type: 'string',
      description:
        'Heading above the live figures. The figures themselves come from PostHog, npm and GitHub and are not edited here.',
    },
    {
      name: 'description',
      label: 'Description',
      type: 'string',
      ui: {
        component: 'textarea',
      },
      description: 'Short paragraph under the heading. Leave blank to hide.',
    },
    {
      name: 'methodology',
      label: 'How we count',
      type: 'rich-text',
      description:
        'Shown under the figures: where they come from and what is left out.',
    },
  ],
};
