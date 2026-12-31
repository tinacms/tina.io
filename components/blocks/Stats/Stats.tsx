'use client';

import { contentComponents } from 'components/tinaMarkdownComponents/contentComponents';
import { type ReactNode, useEffect, useState } from 'react';
import { tinaField } from 'tinacms/dist/react';
import { TinaMarkdown } from 'tinacms/dist/rich-text';
import type {
  LiveBreakdown,
  LiveSeries,
  LiveStat,
  LiveStats,
  StatSource,
} from 'utils/stats/types';
import {
  BODY,
  BODY_MUTED,
  BODY_SMALL,
  CAPTION,
  EYEBROW,
  LABEL,
  PAGE_TITLE,
  SECTION_TITLE,
  STAT_FIGURE,
} from '@/component/styles/typography';
import { SegmentedToggle } from '@/component/ui/SegmentedToggle';
import { SkeletonBar } from '@/component/ui/SkeletonBar';
import { formatDate } from '@/utils/formatDate';
import { DocsTextWrapper } from '../../layout/DocsTextWrapper';
import {
  ChartUnavailable,
  RankedBars,
  Ring,
  SplitBar,
} from './charts/Breakdowns';
import { ColumnChart } from './charts/ColumnChart';
import { CountUp } from './charts/CountUp';
import { formatCount } from './charts/format';
import { LineChart, weekTitle } from './charts/LineChart';
import { Sparkline } from './charts/Sparkline';
import { Ticker, type TickerItem } from './charts/Ticker';
import { formatStatValue } from './formatStatValue';
import { SourceLine, SourceLogo } from './SourceLogo';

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
  'flex min-w-0 flex-col gap-4 rounded-2xl border border-gray-200/80 bg-white/60 p-6 shadow-lg backdrop-blur-sm';

/** Each npm package keeps its colour whichever one is picked. */
const PACKAGE_COLORS: Record<string, string> = {
  tinacms: 'var(--chart-1)',
  '@tinacms/cli': 'var(--chart-2)',
  'create-tina-app': 'var(--chart-3)',
};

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
      <header className="pt-20 pb-10 md:pt-28 md:pb-12">
        <LivePill state={state} />
        <h1
          className={`mt-6 ${PAGE_TITLE}`}
          data-tina-field={tinaField(data, 'title')}
        >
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
        <div
          className={`mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 ${BODY_MUTED}`}
        >
          <span>Live data from</span>
          <SourceLogo source="PostHog" scale={1.25} />
          <SourceLogo source="npm" scale={1.25} />
          <SourceLogo source="GitHub" scale={1.25} />
        </div>
      </header>

      {state.status === 'loading' && <Placeholder />}
      {state.status === 'failed' && (
        <p className={`pb-16 ${BODY}`}>
          The figures didn’t load. Try again in a minute.
        </p>
      )}
      {state.status === 'loaded' && <Dashboard stats={state.stats} />}

      {data?.methodology && (
        <section
          className="max-w-4xl pt-8 pb-24"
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

function Dashboard({ stats }: { stats: LiveStats }) {
  const figures = Object.fromEntries(
    stats.groups.flatMap((group) => group.stats).map((stat) => [stat.id, stat]),
  ) as Record<string, LiveStat>;
  const { charts } = stats;
  const npm = (name: string) => figures[`npm-${name}`];
  const npmDaily = (name: string) =>
    charts.npmDaily.find((series) => series.label === name);

  return (
    <div className="flex flex-col gap-16 pb-8">
      <Ticker items={tickerItems(stats)} />

      <section
        aria-label="Headline figures"
        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
      >
        <KpiTile
          eyebrow="Editors"
          stat={figures.editors}
          trend={charts.dailyEditors}
          color="var(--chart-1)"
        />
        <KpiTile
          eyebrow="Commits"
          stat={figures.commits}
          trend={charts.dailyCommits}
          color="var(--chart-2)"
        />
        <KpiTile
          eyebrow="npm downloads"
          stat={npm('tinacms')}
          trend={npmDaily('tinacms') ?? null}
          color="var(--chart-1)"
        />
        <GitHubTile github={charts.github} stars={figures['github-stars']} />
      </section>

      <Band
        id="editing"
        title="Editing"
        intro="People saving changes on live TinaCMS sites, and where they are."
      >
        <div className="grid gap-6 lg:grid-cols-3">
          <DailyCard
            className="lg:col-span-2"
            series={[
              { key: 'editors', label: 'Editors', series: charts.dailyEditors },
              { key: 'saves', label: 'Saves', series: charts.dailySaves },
            ]}
            color="var(--chart-1)"
            title="Every day, the last 30 days"
            note="Weekends are shaded. Each day is rounded down and counted once per browser."
          />
          <Card eyebrow="Reach">
            <FigureRow stat={figures['live-sites']} />
            <FigureRow stat={figures.countries} />
            <FigureRow stat={figures.images} />
            <SourceLine source="PostHog" />
          </Card>
          <BreakdownCard
            eyebrow="Where editors are"
            breakdown={charts.countries}
            chart={(b) => <RankedBars slices={b.slices} />}
            note="Share of editors, by IP address. Countries under 50 editors are in Other."
          />
          <BreakdownCard
            eyebrow="Browser language"
            breakdown={charts.languages}
            chart={(b) => (
              <RankedBars slices={b.slices} color="var(--chart-2)" />
            )}
            note={figures.english?.whoCounted}
          />
          <BreakdownCard
            eyebrow="Device"
            breakdown={charts.devices}
            chart={(b) => <SplitBar slices={b.slices} />}
            note={figures.desktop?.whoCounted}
          />
        </div>
      </Band>

      <Band
        id="building"
        title="Building"
        intro="Commits from TinaCloud, new projects, and the tools developers use."
      >
        <div className="grid gap-6 lg:grid-cols-3">
          <DailyCard
            className="lg:col-span-2"
            series={[
              {
                key: 'commits',
                label: 'Commits',
                series: charts.dailyCommits,
              },
            ]}
            color="var(--chart-2)"
            title="Commits through TinaCloud, every day"
            note={figures.commits?.whoCounted}
          />
          <Card eyebrow="Projects">
            <FigureRow stat={figures.projects} />
            <FigureRow stat={figures.commits} />
            <SourceLine source="PostHog" />
          </Card>
          <RingCard
            eyebrow="New projects"
            stat={figures.astro}
            breakdown={charts.templates}
            color="var(--chart-1)"
          />
          <BreakdownCard
            className="lg:col-span-2"
            eyebrow="Developers in an AI app"
            breakdown={orderAiApps(charts.aiApps)}
            chart={(b) => <SplitBar slices={b.slices} neutral={['none']} />}
            note={figures['ai-apps']?.whoCounted}
            lead={figures['ai-apps']}
          />
        </div>
      </Band>

      <Band
        id="hosting"
        title="Hosting"
        intro="Where live TinaCMS sites keep their content, and who serves them."
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <RingCard
            eyebrow="Content backend"
            stat={figures.tinacloud}
            breakdown={charts.backends}
            color="var(--chart-1)"
          />
          <BreakdownCard
            eyebrow="Hosting platform"
            breakdown={charts.platforms}
            chart={(b) => <SplitBar slices={b.slices} />}
            note={figures.cloudflare?.whoCounted}
            lead={figures.cloudflare}
          />
        </div>
      </Band>

      <Band
        id="open-source"
        title="Open source"
        intro="Public numbers anyone can check on npm and GitHub."
      >
        <div className="grid gap-6 lg:grid-cols-3">
          <NpmCard className="lg:col-span-3" weekly={charts.npmWeekly} />
          {charts.npmDaily.map((series) => (
            <Card key={series.id} eyebrow={series.label}>
              <BigFigure stat={npm(series.label)} />
              <Sparkline
                points={series.points}
                color={PACKAGE_COLORS[series.label] ?? 'var(--chart-1)'}
              />
              <span className={CAPTION}>Daily downloads, the last 30 days</span>
              <SourceLine
                source="npm"
                href={`https://www.npmjs.com/package/${series.label}`}
              />
            </Card>
          ))}
        </div>
      </Band>
    </div>
  );
}

// ─── Header ────────────────────────────────────────────────────────────────

function LivePill({ state }: { state: LoadState }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  let detail = 'The last 30 days, updated every hour';
  if (state.status === 'loaded') {
    const { windowDays, generatedAt } = state.stats;
    const minutes = Math.max(
      0,
      Math.round((now - new Date(generatedAt).getTime()) / 60_000),
    );
    const age =
      minutes < 1
        ? 'just now'
        : minutes === 1
          ? '1 minute ago'
          : `${minutes} minutes ago`;
    detail = `The last ${windowDays} days to ${formatDayAndDate(generatedAt)} · worked out ${age}`;
  }

  return (
    <p
      className={`inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-gray-200/80 bg-white/70 py-1.5 pr-4 pl-3 shadow-sm backdrop-blur-sm ${CAPTION}`}
    >
      <span className="relative flex size-2.5" aria-hidden="true">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--chart-live)] opacity-60 motion-reduce:animate-none" />
        <span className="relative inline-flex size-2.5 rounded-full bg-[var(--chart-live)]" />
      </span>
      <span className={LABEL}>Live</span>
      <span>{detail}</span>
    </p>
  );
}

function tickerItems(stats: LiveStats): TickerItem[] {
  return stats.groups
    .flatMap((group) => group.stats)
    .filter((stat) => stat.value != null)
    .map((stat) => ({
      id: stat.id,
      figure: formatStatValue(stat).text,
      text: stat.meaning,
    }));
}

// ─── Layout ────────────────────────────────────────────────────────────────

function Band({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`stats-${id}`} className="flex flex-col gap-6">
      <div>
        <h2 id={`stats-${id}`} className={SECTION_TITLE}>
          {title}
        </h2>
        <p className={`mt-2 max-w-2xl ${BODY}`}>{intro}</p>
      </div>
      {children}
    </section>
  );
}

function Card({
  eyebrow,
  className = '',
  children,
}: {
  eyebrow: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <article className={`${CARD_CLASS} ${className}`}>
      <h3 className={EYEBROW}>{eyebrow}</h3>
      {children}
    </article>
  );
}

// ─── Figures ───────────────────────────────────────────────────────────────

/** A figure in STAT_FIGURE, counting up into place. */
function BigFigure({ stat }: { stat: LiveStat | undefined }) {
  if (!stat) {
    return <span className={STAT_FIGURE}>—</span>;
  }
  const shown = formatStatValue(stat);
  if (stat.value == null) {
    return (
      <span className={STAT_FIGURE}>
        <span aria-hidden="true">{shown.text}</span>
        <span className="sr-only">{shown.spoken}</span>
      </span>
    );
  }
  return (
    <CountUp
      className={STAT_FIGURE}
      value={stat.value}
      spoken={shown.spoken}
      format={(value) =>
        stat.unit === 'percent'
          ? `${Math.round(value)}%`
          : formatCount(value, stat.atLeast)
      }
    />
  );
}

function KpiTile({
  eyebrow,
  stat,
  trend,
  color,
}: {
  eyebrow: string;
  stat: LiveStat | undefined;
  trend: LiveSeries | null;
  color: string;
}) {
  return (
    <Card eyebrow={eyebrow}>
      <BigFigure stat={stat} />
      {stat && <span className={BODY_SMALL}>{stat.meaning}</span>}
      {trend && <Sparkline points={trend.points} color={color} />}
      {stat && <SourceLine source={stat.source} href={stat.sourceUrl} />}
    </Card>
  );
}

function GitHubTile({
  github,
  stars,
}: {
  github: LiveStats['charts']['github'];
  stars: LiveStat | undefined;
}) {
  const extras = [
    { label: 'Forks', value: github?.forks },
    { label: 'Open issues and pull requests', value: github?.openIssues },
  ];
  return (
    <Card eyebrow="GitHub stars">
      <BigFigure stat={stars} />
      {stars && <span className={BODY_SMALL}>{stars.meaning}</span>}
      <dl className="grid grid-cols-2 gap-3">
        {extras.map((extra) => (
          <div key={extra.label} className="flex flex-col">
            <dt className={CAPTION}>{extra.label}</dt>
            <dd className={`tabular-nums ${LABEL}`}>
              {extra.value == null ? '—' : formatCount(extra.value)}
            </dd>
          </div>
        ))}
      </dl>
      <SourceLine
        source="GitHub"
        href={github ? `https://github.com/${github.repo}` : undefined}
      />
    </Card>
  );
}

/** A figure on one line, with what it counts underneath. */
function FigureRow({ stat }: { stat: LiveStat | undefined }) {
  if (!stat) {
    return null;
  }
  return (
    <div className="flex flex-col gap-1 border-b border-slate-200/80 pb-4 last-of-type:border-0">
      <BigFigure stat={stat} />
      <span className={BODY_SMALL}>{stat.meaning}</span>
    </div>
  );
}

// ─── Chart cards ───────────────────────────────────────────────────────────

function DailyCard({
  series,
  title,
  note,
  color,
  className = '',
}: {
  series: { key: string; label: string; series: LiveSeries | null }[];
  title: string;
  note?: string;
  color: string;
  className?: string;
}) {
  const [picked, setPicked] = useState(series[0].key);
  const current = series.find((s) => s.key === picked) ?? series[0];
  return (
    <Card eyebrow={title} className={className}>
      {series.length > 1 && (
        <div className="max-w-xs">
          <SegmentedToggle
            label="Daily figure"
            options={series.map((s) => ({ value: s.key, label: s.label }))}
            value={picked}
            onChange={setPicked}
          />
        </div>
      )}
      {current.series ? (
        <div className="pt-10">
          <ColumnChart
            key={current.key}
            points={current.series.points}
            label={current.series.label}
            atLeast={current.series.atLeast}
            color={color}
          />
        </div>
      ) : (
        <ChartUnavailable />
      )}
      {note && <span className={CAPTION}>{note}</span>}
      <SourceLine source="PostHog" />
    </Card>
  );
}

function BreakdownCard({
  eyebrow,
  breakdown,
  chart,
  note,
  lead,
  className = '',
}: {
  eyebrow: string;
  breakdown: LiveBreakdown | null;
  chart: (breakdown: LiveBreakdown) => ReactNode;
  note?: string;
  /** A headline figure above the chart. */
  lead?: LiveStat;
  className?: string;
}) {
  return (
    <Card eyebrow={eyebrow} className={className}>
      {lead && (
        <div className="flex flex-col gap-1">
          <BigFigure stat={lead} />
          <span className={BODY_SMALL}>{lead.meaning}</span>
        </div>
      )}
      {breakdown ? (
        <>
          <span className={BODY_MUTED}>Share of {breakdown.of}</span>
          {chart(breakdown)}
        </>
      ) : (
        <ChartUnavailable />
      )}
      {note && <span className={CAPTION}>{note}</span>}
      <SourceLine source={breakdown?.source ?? ('PostHog' as StatSource)} />
    </Card>
  );
}

function RingCard({
  eyebrow,
  stat,
  breakdown,
  color,
}: {
  eyebrow: string;
  stat: LiveStat | undefined;
  breakdown: LiveBreakdown | null;
  color: string;
}) {
  return (
    <Card eyebrow={eyebrow}>
      {stat?.value != null ? (
        <div className="flex flex-wrap items-center gap-6">
          <Ring share={stat.value} label={stat.meaning} color={color} />
          <span className={`min-w-0 flex-1 basis-40 ${BODY_SMALL}`}>
            {stat.meaning}
          </span>
        </div>
      ) : (
        <ChartUnavailable />
      )}
      {breakdown && <SplitBar slices={breakdown.slices} />}
      {stat?.whoCounted && <span className={CAPTION}>{stat.whoCounted}</span>}
      <SourceLine source="PostHog" />
    </Card>
  );
}

function NpmCard({
  weekly,
  className = '',
}: {
  weekly: LiveSeries[];
  className?: string;
}) {
  const [picked, setPicked] = useState(weekly[0]?.label ?? 'tinacms');
  const current = weekly.find((series) => series.label === picked) ?? weekly[0];
  return (
    <Card
      eyebrow="npm downloads, every week of the last year"
      className={className}
    >
      {weekly.length > 1 && (
        <PackagePicker
          names={weekly.map((series) => series.label)}
          value={current.label}
          onChange={setPicked}
        />
      )}
      {current ? (
        <div className="pt-10">
          <LineChart
            key={current.label}
            points={current.points}
            label="downloads"
            color={PACKAGE_COLORS[current.label] ?? 'var(--chart-1)'}
            pointTitle={weekTitle}
          />
        </div>
      ) : (
        <ChartUnavailable />
      )}
      <span className={CAPTION}>
        Seven-day totals from npm, ending yesterday. Includes CI installs and
        mirrors.
      </span>
      <SourceLine
        source="npm"
        href={
          current ? `https://www.npmjs.com/package/${current.label}` : undefined
        }
      />
    </Card>
  );
}

/**
 * Pick a package. Each chip carries its package's colour, so the picker is
 * also the chart's legend.
 */
function PackagePicker({
  names,
  value,
  onChange,
}: {
  names: string[];
  value: string;
  onChange: (name: string) => void;
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a pressed-button group, like SegmentedToggle
    <div role="group" aria-label="Package" className="flex flex-wrap gap-2">
      {names.map((name) => {
        const selected = name === value;
        return (
          <button
            key={name}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(name)}
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 transition-colors ${LABEL} ${
              selected
                ? 'border-slate-300 bg-white shadow-sm'
                : 'border-transparent bg-white/40 opacity-70 hover:opacity-100'
            }`}
          >
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full"
              style={{ background: PACKAGE_COLORS[name] ?? 'var(--chart-1)' }}
            />
            {name}
          </button>
        );
      })}
    </div>
  );
}

/** Claude, then the other AI apps, then the developers in none. */
function orderAiApps(breakdown: LiveBreakdown | null): LiveBreakdown | null {
  if (!breakdown) {
    return null;
  }
  const none = breakdown.slices.filter((slice) => slice.id === 'none');
  const apps = breakdown.slices.filter((slice) => slice.id !== 'none');
  return { ...breakdown, slices: [...apps, ...none] };
}

function Placeholder() {
  return (
    <div className="grid gap-6 pb-12 sm:grid-cols-2 lg:grid-cols-4">
      {['one', 'two', 'three', 'four'].map((key) => (
        <div key={key} className={CARD_CLASS}>
          <SkeletonBar width="w-24" />
          <SkeletonBar width="w-48" />
          <SkeletonBar width="w-36" />
        </div>
      ))}
    </div>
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
