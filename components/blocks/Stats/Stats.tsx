'use client';

import { contentComponents } from 'components/tinaMarkdownComponents/contentComponents';
import { useEffect, useState } from 'react';
import { tinaField } from 'tinacms/dist/react';
import { TinaMarkdown } from 'tinacms/dist/rich-text';
import type { LiveStat, LiveStats } from 'utils/stats/types';
import {
  BODY,
  BODY_MUTED,
  BODY_SMALL,
  CAPTION,
  CARD_TITLE,
  LINK,
  PAGE_TITLE,
  SUB_HEADING,
} from '@/component/styles/typography';
import { SkeletonBar } from '@/component/ui/SkeletonBar';
import { formatDate } from '@/utils/formatDate';
import { DocsTextWrapper } from '../../layout/DocsTextWrapper';
import { formatStatValue } from './formatStatValue';

type StatsBlockData = {
  title?: string;
  description?: string;
  methodology?: any;
};

type LoadState =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'loaded'; stats: LiveStats };

const CARD_CLASS =
  'flex flex-col gap-2 rounded-2xl border border-gray-200/80 bg-white/60 p-6 shadow-lg backdrop-blur-sm';

/** One placeholder card per figure while the numbers load. */
const PLACEHOLDER_CARDS = ['one', 'two', 'three'];

export function StatsBlock({ data }: { data: StatsBlockData }) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    fetch('/api/stats')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
      })
      .then((stats: LiveStats) => {
        if (!cancelled) {
          setState({ status: 'loaded', stats });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState({ status: 'failed' });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const title = data?.title ?? 'TinaCMS by the numbers';

  return (
    <div className="mx-auto w-full max-w-7xl px-5 md:px-8">
      <header className="pt-20 pb-10 md:pt-28 md:pb-14">
        <h1 className={PAGE_TITLE} data-tina-field={tinaField(data, 'title')}>
          {title}
        </h1>
        {data?.description && (
          <p
            className={`mt-4 max-w-2xl ${BODY}`}
            data-tina-field={tinaField(data, 'description')}
          >
            {data.description}
          </p>
        )}
        <p className={`mt-4 ${BODY_MUTED}`}>
          <WindowLine state={state} />
        </p>
      </header>

      {state.status === 'loading' && <PlaceholderGrid />}
      {state.status === 'failed' && (
        <p className={`pb-16 ${BODY}`}>
          The figures didn’t load. Try again in a minute.
        </p>
      )}
      {state.status === 'loaded' &&
        state.stats.groups.map((group) => (
          <section key={group.id} className="pb-12">
            <h2 className={`mb-6 ${SUB_HEADING}`}>{group.title}</h2>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {group.stats.map((stat) => (
                <StatCard key={stat.id} stat={stat} />
              ))}
            </ul>
          </section>
        ))}

      {data?.methodology && (
        <section
          className="max-w-4xl pt-4 pb-24"
          data-tina-field={tinaField(data, 'methodology')}
        >
          <DocsTextWrapper>
            <TinaMarkdown
              components={contentComponents}
              content={data.methodology}
            />
          </DocsTextWrapper>
        </section>
      )}
    </div>
  );
}

function WindowLine({ state }: { state: LoadState }) {
  if (state.status !== 'loaded') {
    return <>The last 30 days, updated every hour.</>;
  }
  const { windowDays, generatedAt } = state.stats;
  return (
    <>
      The last {windowDays} days to {formatDayAndDate(generatedAt)}, updated
      every hour.
    </>
  );
}

function StatCard({ stat }: { stat: LiveStat }) {
  const shown = formatStatValue(stat);
  return (
    <li className={CARD_CLASS}>
      <span className={CARD_TITLE}>
        <span aria-hidden="true">{shown.text}</span>
        <span className="sr-only">{shown.spoken}</span>
      </span>
      <span className={BODY_SMALL}>{stat.meaning}</span>
      {stat.whoCounted && <span className={CAPTION}>{stat.whoCounted}</span>}
      <span className={`mt-auto pt-2 ${CAPTION}`}>
        Source:{' '}
        {stat.sourceUrl ? (
          <a
            href={stat.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={LINK}
          >
            {stat.source}
          </a>
        ) : (
          stat.source
        )}
      </span>
    </li>
  );
}

function PlaceholderGrid() {
  return (
    <ul className="grid gap-6 pb-12 sm:grid-cols-2 lg:grid-cols-3">
      {PLACEHOLDER_CARDS.map((key) => (
        <li key={key} className={CARD_CLASS}>
          <SkeletonBar width="w-24" />
          <SkeletonBar width="w-48" />
        </li>
      ))}
    </ul>
  );
}

/** "Thu 31 Dec 2026": the site's date with the day in front. */
function formatDayAndDate(iso: string): string {
  const day = new Date(iso).toLocaleString('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  });
  return `${day} ${formatDate(iso)}`;
}
