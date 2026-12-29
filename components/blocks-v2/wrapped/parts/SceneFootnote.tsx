import type { PageBlocksWrappedStat } from 'tina/__generated__/types';
import { tinaField } from 'tinacms/dist/react';
import { CAPTION, LABEL } from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { NumbersTable, type Table } from './NumbersTable';

/** Who the number counts and when. Every scene ends with one. */
export const SceneFootnote = ({
  data,
  table,
  className,
}: {
  data: PageBlocksWrappedStat;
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
    {table && <NumbersTable table={table} />}
  </div>
);
