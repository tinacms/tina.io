import { tinaField } from 'tinacms/dist/react';
import { CAPTION, LABEL, LINK } from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import type { StatText } from '../types';
import { NumbersTable, type Table } from './NumbersTable';

/** Who the number counts and when. Every scene ends with one. */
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
      )}{' '}
      {data.articleUrl && (
        <a
          href={data.articleUrl}
          className={LINK}
          data-tina-field={tinaField(data, 'articleUrl')}
        >
          How we counted<span className="sr-only"> {data.meaning}</span>
        </a>
      )}
    </p>
    {table && <NumbersTable table={table} />}
  </div>
);
