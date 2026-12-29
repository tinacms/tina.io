import { tinaField } from 'tinacms/dist/react';
import { DATA } from '@/component/styles/data';
import { CAPTION, LABEL } from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { formatValue, percentOf } from '../format';
import { useReveal } from '../useReveal';
import type { RankingData } from './types';

/** Biggest to smallest, one bar each. */
export const Ranking = ({ data }: { data: RankingData }) => {
  const { ref, revealed } = useReveal<HTMLOListElement>();
  const ranks = data.ranks ?? [];
  const max = Math.max(1, ...ranks.map((rank) => rank.value ?? 0));

  return (
    <ol ref={ref} className="flex flex-col gap-2">
      {ranks.map((rank) => (
        <li
          key={rank.label}
          className="flex items-center gap-3"
          data-tina-field={tinaField(rank as never, 'label')}
        >
          <span className={`${LABEL} w-24 shrink-0`}>{rank.label}</span>
          <span className="flex flex-1 items-center gap-2 pr-10">
            <span
              aria-hidden="true"
              className={cn(
                DATA.lead,
                'h-4 shrink-0 rounded-r bg-current transition-[width] duration-700',
              )}
              style={{
                width: revealed ? percentOf(rank.value, max) : '0%',
              }}
            />
            <span className={CAPTION}>
              {formatValue(rank.value, data.unit)}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
};
