import type { Template } from 'tinacms';

/** To add one, draw it in CountryFlag.tsx too. */
export const FLAG_COUNTRIES = ['China'] as const;

export const countryFlagTemplate: Template & { inline: true } = {
  name: 'CountryFlag',
  label: 'Country Flag',
  inline: true,
  fields: [
    {
      name: 'country',
      label: 'Country',
      type: 'string',
      required: true,
      description: 'Goes in a sentence, straight after the country’s name',
      options: [...FLAG_COUNTRIES],
    },
  ],
};
