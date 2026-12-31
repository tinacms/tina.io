import { blogsCollection } from './blogs';

// Reports use the blog's fields and editor as they are, at /reports.
export const reportsCollection = {
  ...blogsCollection,
  name: 'report',
  label: 'Reports',
  path: 'content/reports',
  fields: blogsCollection.fields.map((field) => {
    if (field.name === 'seo') {
      return {
        ...field,
        description:
          'Meta Information – if not set, the meta description will be set to a standard default, and title to "Title | TinaCMS Reports" per the field below',
      };
    }
    if (field.name === 'prev') {
      return {
        ...field,
        label: 'Previous Report',
        description:
          '(Optional) link to an earlier report at the bottom of this one',
        collections: ['report'],
      };
    }
    if (field.name === 'next') {
      return {
        ...field,
        label: 'Next Report',
        description:
          '(Optional) link to a later report at the bottom of this one',
        collections: ['report'],
      };
    }
    if (field.name === 'date') {
      return {
        ...field,
        description:
          'Required. The reports list sorts by this date. A report with no date does not show in the list.',
      };
    }
    return field;
  }),
};
