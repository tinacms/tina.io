import { tinaField } from 'tinacms/dist/react';
import { CAPTION, LABEL } from '@/component/styles/typography';
import { TextLink } from '@/component/ui/TextLink';
import { cn } from '@/lib/utils';
import type { StatText } from '../types';
import { NumbersTable, type Table } from './NumbersTable';

/** Who the number counts and when, and a link to the article's part on it. */
export const SceneFootnote = ({
  data,
  table,
  className,
}: {
  data: StatText;
  table?: Table;
  className?: string;
}) => (
  <div
    className={cn(
      'relative mx-auto flex w-full max-w-3xl flex-col items-center gap-2 px-4 text-center',
      className,
    )}
  >
    <p className={CAPTION}>
      <span className={LABEL}>Who’s counted:</span>{' '}
      <span data-tina-field={tinaField(data, 'whoCounted')}>
        {data.whoCounted}
      </span>{' '}
      {data.period && (
        <span data-tina-field={tinaField(data, 'period')}>{data.period}</span>
      )}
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
            about {data.stat} {data.meaning}
          </span>
        </span>
      </TextLink>
    )}
    {table && <NumbersTable table={table} />}
  </div>
);
