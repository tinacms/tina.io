import { tinaField } from 'tinacms/dist/react';
import { CAPTION, LABEL } from '@/component/styles/typography';
import { BrandLogo } from '@/component/ui/BrandLogo';
import { TextLink } from '@/component/ui/TextLink';
import { cn } from '@/lib/utils';
import type { StatText } from '../types';
import { withoutButtons } from './EditButton';
import { NumbersTable, type Table } from './NumbersTable';

/** Where the number comes from, when and who it counts, and a link to the
    article's part on it. */
export const SceneFootnote = ({
  data,
  table,
  onDark = false,
  className,
}: {
  data: StatText;
  table?: Table;
  onDark?: boolean;
  className?: string;
}) => (
  <div
    className={cn(
      'relative mx-auto flex w-full max-w-3xl flex-col items-center gap-2 px-4 text-center',
      className,
    )}
  >
    <p className={CAPTION}>
      <span className={LABEL}>Source:</span>{' '}
      {data.source && (
        <span data-tina-field={tinaField(data, 'source')}>
          <BrandLogo
            name={data.source}
            kind={data.source === 'GitHub' ? 'mark' : 'wordmark'}
            onDark={onDark}
            className="mx-1 inline-block h-5 align-[-0.3em]"
          />
        </span>
      )}{' '}
      {data.period && (
        <span data-tina-field={tinaField(data, 'period')}>{data.period}</span>
      )}{' '}
      <span data-tina-field={tinaField(data, 'whoCounted')}>
        {data.whoCounted}
      </span>
    </p>
    {data.articleUrl && (
      <TextLink
        href={data.articleUrl}
        data-tina-field={tinaField(data, 'articleUrl')}
      >
        <span>
          Read more
          <span className="sr-only">
            {' '}
            about {data.stat} {withoutButtons(data.meaning)}
          </span>
        </span>
      </TextLink>
    )}
    {table && <NumbersTable table={table} />}
  </div>
);
