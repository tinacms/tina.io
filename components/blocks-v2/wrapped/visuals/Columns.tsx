import { tinaField } from 'tinacms/dist/react';
import { DATA } from '@/component/styles/data';
import { CAPTION, LABEL } from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { formatValue, percentOf } from '../format';
import { useReveal } from '../useReveal';
import { Tooltip } from './Tooltip';
import type { ColumnsData } from './types';

/** Up to a week of columns can each carry a value without crowding. */
const MAX_LABELLED = 7;

/** One column per day or month. Highlighted columns carry the point. */
export const Columns = ({ data }: { data: ColumnsData }) => {
  const { ref, revealed } = useReveal<HTMLOListElement>();
  const columns = data.columns ?? [];
  const max = Math.max(1, ...columns.map((column) => column.value ?? 0));

  return (
    <ol ref={ref} className="flex gap-1 sm:gap-2">
      {columns.map((column, i) => (
        <li
          key={column.label}
          className="group relative flex min-w-0 flex-1 flex-col items-center gap-2"
          data-tina-field={tinaField(column as never, 'value')}
        >
          <Tooltip>
            {column.label}: {formatValue(column.value, data.unit)}
          </Tooltip>
          {/* The padding leaves room for the value above the tallest column. */}
          <div className="h-60 w-full border-b border-slate-200 pt-7">
            <div className="flex h-full items-end justify-center">
              {/* The value hangs off the column, so it can't squash it. */}
              <span
                className={cn(
                  column.highlight ? DATA.lead : DATA.context,
                  'relative w-full max-w-10 rounded-t bg-current transition-[height] duration-700',
                )}
                style={{
                  height: revealed ? percentOf(column.value, max) : '0%',
                }}
              >
                {(column.highlight || columns.length <= MAX_LABELLED) && (
                  <span
                    className={`${LABEL} absolute bottom-full left-1/2 -translate-x-1/2 pb-1`}
                  >
                    {formatValue(column.value, data.unit)}
                  </span>
                )}
              </span>
            </div>
          </div>
          <span
            className={cn(
              CAPTION,
              // A year of labels doesn't fit a phone, so show every other one.
              columns.length > MAX_LABELLED && i % 2 && 'invisible sm:visible',
            )}
          >
            {column.label}
          </span>
        </li>
      ))}
    </ol>
  );
};
