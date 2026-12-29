import Image from 'next/image';
import type { PageBlocksWrappedHero } from 'tina/__generated__/types';
import { tinaField } from 'tinacms/dist/react';
import {
  BODY,
  BODY_SMALL,
  LABEL,
  PAGE_TITLE,
} from '@/component/styles/typography';
import Container from '@/component/util/Container';

export const WrappedHero = ({ data }: { data: PageBlocksWrappedHero }) => (
  <Container className="grid items-center gap-8 pb-12 pt-10 md:grid-cols-2 lg:pb-20">
    <div className="flex flex-col gap-6">
      <h1 className={PAGE_TITLE} data-tina-field={tinaField(data, 'title')}>
        {data.title}
      </h1>
      {data.opening && (
        <p className={BODY} data-tina-field={tinaField(data, 'opening')}>
          {data.opening}
        </p>
      )}
      {data.whoCounted && (
        <div
          className="flex flex-col gap-1 border-l-4 border-orange-500 pl-4"
          data-tina-field={tinaField(data, 'whoCounted')}
        >
          <p className={LABEL}>Who the numbers count</p>
          <p className={BODY_SMALL}>{data.whoCounted}</p>
        </div>
      )}
    </div>
    {data.image && (
      <div className="relative mx-auto h-72 w-full max-w-md md:h-96">
        <Image
          src={data.image}
          alt=""
          fill={true}
          sizes="(max-width: 768px) 90vw, 448px"
          priority={true}
          className="object-contain"
          data-tina-field={tinaField(data, 'image')}
        />
      </div>
    )}
  </Container>
);
