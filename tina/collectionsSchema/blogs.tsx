import {
  barChartTemplate,
  lineChartTemplate,
} from '../../components/tinaMarkdownComponents/charts/charts.template';
import { countryFlagTemplate } from '../../components/tinaMarkdownComponents/countryFlag.template';
import { pricingComparisonTemplate } from '../../components/tinaMarkdownComponents/pricingComparison.template';
import { seoInformation } from './sharedFields/seoInformation';

export const blogsCollection = {
  name: 'post',
  label: 'Blog Posts',
  path: 'content/blog',
  format: 'mdx',
  ui: {
    defaultItem: () => ({ date: new Date().toISOString() }),
    beforeSubmit: async ({ values }) => {
      return {
        ...values,
        last_edited: new Date().toISOString(),
      };
    },
  },
  fields: [
    {
      ...seoInformation,
      description:
        'Meta Information – if not set, the meta description will be set to a standard default, and title to "Title | Tina Blogs" per the field below',
    },
    {
      type: 'string',
      name: 'title',
      label: 'Title',
      required: true,
      list: false,
      ui: {
        validate: (value) => {
          if (value?.length > 70) {
            return 'Title can not be more then 70 characters long';
          }
        },
      },
    },
    {
      type: 'string',
      name: 'date',
      label: 'Date Created',
      required: true,
      description:
        'Required. The home page and the blog list sort by this date. A post with no date does not show in either list.',
      ui: {
        component: 'date',
      },
    },
    {
      type: 'string',
      name: 'last_edited',
      label: 'Last Edited',
      ui: {
        component: 'hidden',
      },
    },
    {
      // TODO create an authors collection and make this a relation field
      type: 'string',
      name: 'author',
      label: 'Author',
    },
    {
      type: 'reference',
      name: 'prev',
      label: 'Previous Post',
      description:
        '(Optional) link to an earlier post at the bottom of this one',
      collections: ['post'],
    },
    {
      type: 'reference',
      name: 'next',
      label: 'Next Post',
      description: '(Optional) link to a later post at the bottom of this one',
      collections: ['post'],
    },
    {
      type: 'rich-text',
      name: 'body',
      label: 'Body',
      isBody: true,
      parser: {
        type: 'mdx',
      },
      templates: [
        pricingComparisonTemplate,
        barChartTemplate,
        lineChartTemplate,
        countryFlagTemplate,
        {
          name: 'UpdateCallout',
          label: 'Update Callout',
          fields: [
            {
              name: 'body',
              label: 'Body',
              type: 'rich-text',
            },
          ],
        },
        {
          name: 'WarningCallout',
          label: 'Warning Callout',
          fields: [
            {
              name: 'body',
              label: 'Body',
              type: 'rich-text',
            },
          ],
        },
        {
          name: 'apiReference',
          label: 'API Reference',
          fields: [
            {
              type: 'string',
              name: 'title',
              label: 'Title',
            },
            {
              type: 'object',
              name: 'property',
              label: 'Property',
              list: true,
              ui: {
                itemProps: (item) => {
                  return {
                    label: item.groupName
                      ? `${item.groupName} - ${item.name}`
                      : item.name,
                  };
                },
              },
              fields: [
                {
                  type: 'string',
                  name: 'groupName',
                  label: 'Group Name',
                  description:
                    'Adjacent properties with the same group name will be grouped together',
                },
                {
                  type: 'string',
                  name: 'name',
                  label: 'Name',
                },
                {
                  type: 'rich-text',
                  name: 'description',
                  label: 'Description',
                },
                {
                  type: 'string',
                  name: 'type',
                  label: 'Type',
                },
                {
                  type: 'string',
                  name: 'default',
                  label: 'Default',
                },
                {
                  type: 'boolean',
                  name: 'required',
                  label: 'Required',
                },
                {
                  type: 'boolean',
                  name: 'experimental',
                  label: 'Experimental',
                },
              ],
            },
          ],
        },
        {
          name: 'Youtube',
          label: 'Youtube Embed',
          fields: [
            {
              type: 'string',
              name: 'embedSrc',
              label: 'Embed URL',
              description:
                '⚠︎ Only YouTube embed URLs work - they look like this https://www.youtube.com/embed/Yoh2c5RUTiY',
            },
            {
              type: 'string',
              name: 'caption',
              label: 'Caption',
              description: 'The caption of the video',
            },
            {
              type: 'string',
              name: 'minutes',
              label: 'Minutes',
              description: 'The duration of the video in minutes',
            },
          ],
        },
        {
          name: 'WebmEmbed',
          label: 'Webm Embed',
          fields: [
            {
              type: 'string',
              name: 'embedSrc',
              label: 'Embed SRC',
            },
            {
              type: 'string',
              name: 'width',
              label: 'width',
            },
          ],
        },
        {
          name: 'GraphQLCodeBlock',
          label: 'GraphQL Code Block',
          fields: [
            {
              type: 'rich-text',
              name: 'request',
              label: 'Request',
              description: 'Paste GraphQL request code here.',
            },
            {
              type: 'rich-text',
              name: 'response',
              label: 'Response',
              description: 'Paste GraphQL response data here.',
            },
          ],
        },
        {
          name: 'Iframe',
          label: 'Embeded an Iframe',
          fields: [
            { name: 'iframeSrc', type: 'string' },
            {
              name: 'height',
              type: 'number',
              label: 'Height',
              description: 'The hight of the iframe (in px) ',
            },
          ],
        },
        {
          name: 'CreateAppCta',
          label: '"Create Tina App" Call-to-action',
          fields: [
            {
              type: 'string',
              name: 'ctaText',
              label: 'Button Text',
            },
            {
              type: 'string',
              name: 'cliText',
              label: 'CLI Command Example',
            },
          ],
        },
        {
          name: 'Callout',
          label: 'Callout',
          fields: [
            {
              type: 'string',
              name: 'title',
              label: 'Title',
            },
            {
              type: 'string',
              name: 'description',
              label: 'Description',
            },
            {
              type: 'string',
              name: 'url',
              label: 'URL',
            },
            {
              type: 'string',
              name: 'buttonText',
              label: 'Button Text',
            },
          ],
        },
        {
          name: 'Codesandbox',
          label: 'Codesandbox embed',
          fields: [
            {
              type: 'string',
              name: 'embedSrc',
              label: 'Embed URL',
            },
            {
              type: 'string',
              name: 'title',
              label: 'A11y Title',
            },
          ],
        },
        {
          name: 'Diagram',
          label: 'Diagram',
          fields: [
            {
              type: 'string',
              name: 'src',
            },
            {
              type: 'string',
              name: 'alt',
            },
          ],
        },
        {
          name: 'WideImage',
          label: 'Wide Image',
          fields: [
            {
              type: 'image',
              name: 'src',
            },
            {
              type: 'string',
              name: 'alt',
            },
          ],
        },
        {
          name: 'CustomFieldComponentDemo',
          label: 'Field Component Demo [do not use]',
          fields: [{ type: 'string', name: 'test' }],
        },
        {
          name: 'Button',
          label: 'Button',
          fields: [
            {
              type: 'string',
              name: 'label',
              label: 'Label',
            },
            {
              type: 'string',
              name: 'link',
              label: 'Link',
            },
          ],
        },
      ],
    },
  ],
};
