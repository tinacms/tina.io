import type { PageBlocksWrappedMethod } from 'tina/__generated__/types';
import { tinaField } from 'tinacms/dist/react';
import { BODY, SECTION_TITLE } from '@/component/styles/typography';
import { LinkButton } from '@/component/ui/Button';
import Container from '@/component/util/Container';

/** Sends anyone who wants the method to the article that explains it. */
export const WrappedMethod = ({ data }: { data: PageBlocksWrappedMethod }) => (
  <section className="w-full py-16 lg:py-24">
    <Container className="flex flex-col items-center gap-6 text-center">
      <h2 className={SECTION_TITLE} data-tina-field={tinaField(data, 'title')}>
        {data.title}
      </h2>
      <p
        className={`${BODY} max-w-2xl`}
        data-tina-field={tinaField(data, 'text')}
      >
        {data.text}
      </p>
      {data.linkText && (
        <LinkButton
          link={data.linkUrl}
          data-tina-field={tinaField(data, 'linkText')}
        >
          {data.linkText}
        </LinkButton>
      )}
    </Container>
  </section>
);
