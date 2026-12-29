import type { PageBlocksWrappedMethod } from 'tina/__generated__/types';
import { tinaField } from 'tinacms/dist/react';
import { Section } from '@/component/layout/Section';
import {
  BODY_SMALL,
  SECTION_TITLE,
  SUB_HEADING,
} from '@/component/styles/typography';
import { TextLink } from '@/component/ui/TextLink';
import Container from '@/component/util/Container';

export const WrappedMethod = ({ data }: { data: PageBlocksWrappedMethod }) => (
  <Section>
    <Container className="flex flex-col items-start gap-8">
      <h2 className={SECTION_TITLE} data-tina-field={tinaField(data, 'title')}>
        {data.title}
      </h2>
      <dl className="grid gap-x-12 gap-y-6 md:grid-cols-2">
        {data.notes?.map((note) => (
          <div
            key={note.term}
            className="flex flex-col gap-1"
            data-tina-field={tinaField(note, 'meaning')}
          >
            <dt className={SUB_HEADING}>{note.term}</dt>
            <dd className={BODY_SMALL}>{note.meaning}</dd>
          </div>
        ))}
      </dl>
      {data.linkText && (
        <TextLink
          href={data.linkUrl}
          data-tina-field={tinaField(data, 'linkText')}
        >
          {data.linkText}
        </TextLink>
      )}
    </Container>
  </Section>
);
