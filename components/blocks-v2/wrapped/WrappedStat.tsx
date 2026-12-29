import type { PageBlocksWrappedStat } from 'tina/__generated__/types';
import { tinaField } from 'tinacms/dist/react';
import { Section, type SectionColor } from '@/component/layout/Section';
import {
  BODY,
  CAPTION,
  CARD_TITLE,
  LABEL,
  ON_DARK,
  STAT,
} from '@/component/styles/typography';
import Container from '@/component/util/Container';
import { cn } from '@/lib/utils';
import { Visual } from './visuals/Visual';

/**
 * One number, the sentence it finishes, and the chart that proves it. Who the
 * number counts sits on the chart's card, so it stays in any screenshot.
 */
export const WrappedStat = ({ data }: { data: PageBlocksWrappedStat }) => {
  const band = (data.band as SectionColor) || 'white';
  const visuals = data.visuals ?? [];
  const isWide = visuals.some(
    (visual) => visual?.__typename === 'PageBlocksWrappedStatVisualsGlobe',
  );

  return (
    <Section color={band}>
      <Container
        className={cn(
          'grid items-center gap-8 lg:gap-12',
          !isWide && 'lg:grid-cols-[2fr_3fr]',
        )}
      >
        <div
          className={cn(
            'flex max-w-prose flex-col gap-4',
            band === 'night' && ON_DARK,
          )}
        >
          <h2 className="flex flex-col gap-4">
            <span className={STAT} data-tina-field={tinaField(data, 'stat')}>
              {data.stat}
            </span>{' '}
            <span
              className={CARD_TITLE}
              data-tina-field={tinaField(data, 'meaning')}
            >
              {data.meaning}
            </span>
          </h2>
          {data.detail && (
            <p className={BODY} data-tina-field={tinaField(data, 'detail')}>
              {data.detail}
            </p>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-8 rounded-2xl bg-white p-5 shadow-lg sm:p-8">
          {visuals.map((visual) => (
            <Visual
              key={`${visual.__typename}-${visual.takeaway}`}
              data={visual}
            />
          ))}
          <div className="flex flex-col gap-1 border-t border-slate-200 pt-4">
            <p className={LABEL}>Who’s counted</p>
            <p
              className={CAPTION}
              data-tina-field={tinaField(data, 'whoCounted')}
            >
              {data.whoCounted}
            </p>
            {data.period && (
              <p
                className={CAPTION}
                data-tina-field={tinaField(data, 'period')}
              >
                {data.period}
              </p>
            )}
          </div>
        </div>
      </Container>
    </Section>
  );
};
