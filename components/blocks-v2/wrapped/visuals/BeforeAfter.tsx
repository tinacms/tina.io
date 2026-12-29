import { tinaField } from 'tinacms/dist/react';
import { DATA } from '@/component/styles/data';
import { CAPTION, LABEL, SURFACE } from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { formatChange, formatValue, percentOf } from '../format';
import { useReveal } from '../useReveal';
import { Legend } from './Legend';
import type { BeforeAfterData } from './types';

/** Two bars per row, then and now, with the change worked out for the reader. */
export const BeforeAfter = ({ data }: { data: BeforeAfterData }) => {
  const { ref, revealed } = useReveal<HTMLUListElement>();
  const rows = data.rows ?? [];
  const highest = (group: typeof rows) =>
    Math.max(1, ...group.flatMap((row) => [row.before ?? 0, row.after ?? 0]));

  return (
    <div className="flex flex-col gap-6">
      <Legend
        items={[
          { name: data.beforeName, colour: 'context' },
          { name: data.afterName, colour: 'lead' },
        ]}
      />
      <ul ref={ref} className="flex flex-col gap-6">
        {rows.map((row) => {
          const max = data.separateScales ? highest([row]) : highest(rows);
          return (
            <li
              key={row.label}
              className="flex flex-col gap-2"
              data-tina-field={tinaField(row as never, 'label')}
            >
              <div className="flex items-center justify-between gap-3">
                <span className={LABEL}>{row.label}</span>
                <span
                  className={cn(
                    row.highlight ? SURFACE.brand : SURFACE.neutral,
                    'rounded-full px-3 py-0.5',
                  )}
                >
                  <span className={LABEL}>
                    {formatChange(row.before, row.after, data.unit)}
                  </span>
                </span>
              </div>
              {(['before', 'after'] as const).map((key) => (
                <div key={key} className="flex items-center gap-2 pr-16">
                  <span
                    aria-hidden="true"
                    className={cn(
                      key === 'after' ? DATA.lead : DATA.context,
                      'h-5 shrink-0 rounded-r bg-current transition-[width] duration-700',
                    )}
                    style={{
                      width: revealed ? percentOf(row[key], max) : '0%',
                    }}
                  />
                  <span className={CAPTION}>
                    <span className="sr-only">
                      {key === 'after' ? data.afterName : data.beforeName}:{' '}
                    </span>
                    {formatValue(row[key], data.unit)}
                  </span>
                </div>
              ))}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
