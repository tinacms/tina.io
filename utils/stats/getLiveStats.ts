import { type HogQLGroupRow, runHogQL, runHogQLGroups } from './posthog';
import {
  fetchGitHubRepo,
  fetchNpmDailyDownloads,
  fetchNpmDownloads,
  GITHUB_REPO,
  NPM_PACKAGES,
  sumIntoWeeks,
} from './publicSources';
import {
  type CountedKind,
  publishBreakdown,
  publishCount,
  publishDistinct,
  publishSeries,
  publishShare,
} from './publish';
import {
  AI_APP_BREAKDOWN_QUERY,
  AI_APPS_QUERY,
  BACKEND_QUERY,
  COMMITS_QUERY,
  COUNTRIES_QUERY,
  DAILY_COMMITS_QUERY,
  DAILY_EDITING_QUERY,
  DEVICES_QUERY,
  EDITING_QUERY,
  HOSTING_QUERY,
  IMAGES_QUERY,
  LANGUAGES_QUERY,
  NEW_PROJECTS_QUERY,
  PLATFORMS_QUERY,
  STATS_WINDOW_DAYS,
  TEMPLATES_QUERY,
} from './queries';
import type {
  LiveBreakdown,
  LiveCharts,
  LiveSeries,
  LiveStat,
  LiveStats,
  SeriesPoint,
} from './types';

const LIVE_SITES_ONLY =
  'Excludes local development, previews and SSW Consulting’s own sites.';

function telemetryCount(
  id: string,
  value: number | null | undefined,
  meaning: string,
  whoCounted: string,
): LiveStat {
  return {
    id,
    unit: 'count',
    value: publishCount(value),
    atLeast: true,
    meaning,
    whoCounted,
    source: 'PostHog',
  };
}

function telemetryValue(
  id: string,
  unit: LiveStat['unit'],
  value: number | null,
  meaning: string,
  whoCounted: string,
): LiveStat {
  return {
    id,
    unit,
    value,
    atLeast: false,
    meaning,
    whoCounted,
    source: 'PostHog',
  };
}

function otherLanguages(
  languages: number | null | undefined,
  editors: number | null | undefined,
): string {
  const published = publishDistinct(languages, editors);
  if (!published || published < 2) {
    return 'Read from the browser’s language setting.';
  }
  return `The rest browse in ${published - 1} other languages, read from the browser’s language setting.`;
}

const SOURCE_TIMEOUT_MS = 20_000;

/** A source that doesn't answer in time counts as failed, so it can't hang the build. */
function withTimeout<T>(source: Promise<T | null>): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), SOURCE_TIMEOUT_MS);
  });
  return Promise.race([source, timeout]).finally(() => clearTimeout(timer));
}

/**
 * Every figure on /stats over the last 30 days. Each source is asked on its
 * own, so one that fails leaves only its own figures empty.
 */
export async function getLiveStats(): Promise<LiveStats> {
  const [
    editing,
    commits,
    newProjects,
    aiApps,
    hosting,
    backend,
    images,
    github,
    ...downloads
  ] = await Promise.all([
    withTimeout(runHogQL(EDITING_QUERY)),
    withTimeout(runHogQL(COMMITS_QUERY)),
    withTimeout(runHogQL(NEW_PROJECTS_QUERY)),
    withTimeout(runHogQL(AI_APPS_QUERY)),
    withTimeout(runHogQL(HOSTING_QUERY)),
    withTimeout(runHogQL(BACKEND_QUERY)),
    withTimeout(runHogQL(IMAGES_QUERY)),
    withTimeout(fetchGitHubRepo()),
    ...NPM_PACKAGES.map((name) => withTimeout(fetchNpmDownloads(name))),
  ]);
  const stars = github?.stars ?? null;

  const [
    dailyEditing,
    dailyCommits,
    countries,
    languages,
    devices,
    platforms,
    aiAppKinds,
    templates,
    ...npmDays
  ] = await Promise.all([
    withTimeout(runHogQLGroups(DAILY_EDITING_QUERY)),
    withTimeout(runHogQLGroups(DAILY_COMMITS_QUERY)),
    withTimeout(runHogQLGroups(COUNTRIES_QUERY)),
    withTimeout(runHogQLGroups(LANGUAGES_QUERY)),
    withTimeout(runHogQLGroups(DEVICES_QUERY)),
    withTimeout(runHogQLGroups(PLATFORMS_QUERY)),
    withTimeout(runHogQLGroups(AI_APP_BREAKDOWN_QUERY)),
    withTimeout(runHogQLGroups(TEMPLATES_QUERY)),
    ...NPM_PACKAGES.map((name) => withTimeout(fetchNpmDailyDownloads(name))),
  ]);

  const charts: LiveCharts = {
    dailyEditors: dailySeries(
      'daily-editors',
      'editors',
      dailyEditing,
      'editors',
    ),
    dailySaves: dailySeries('daily-saves', 'saves', dailyEditing, 'saves'),
    dailyCommits: dailySeries(
      'daily-commits',
      'commits',
      dailyCommits,
      'commits',
    ),
    npmDaily: npmSeries(npmDays, (days) => days.slice(-STATS_WINDOW_DAYS)),
    npmWeekly: npmSeries(npmDays, sumIntoWeeks),
    countries: breakdown(
      'countries',
      'editors',
      counted(countries),
      editing?.editors,
      {
        label: regionName,
        maxNamed: 9,
      },
    ),
    languages: breakdown(
      'languages',
      'editors',
      counted(languages),
      editing?.editors,
      {
        label: languageName,
        maxNamed: 6,
      },
    ),
    devices: breakdown(
      'devices',
      'editors',
      counted(devices),
      editing?.editors,
      {
        label: (key) => DEVICE_NAMES[key] ?? null,
      },
    ),
    platforms: breakdown(
      'platforms',
      'live sites on a hosting platform’s address',
      counted(platforms),
      hosting?.platform_sites,
      {
        label: (key) => PLATFORM_NAMES[key] ?? null,
        otherLabel: 'Other hosts',
      },
    ),
    backends: breakdown(
      'backends',
      'live sites',
      backend
        ? [
            { key: 'tinacloud', count: backend.tinacloud_sites },
            {
              key: 'self-hosted',
              count:
                backend.live_sites == null || backend.tinacloud_sites == null
                  ? null
                  : backend.live_sites - backend.tinacloud_sites,
            },
          ]
        : null,
      backend?.live_sites,
      { label: (key) => BACKEND_NAMES[key] ?? null },
    ),
    aiApps: breakdown(
      'ai-apps',
      'developers running TinaCMS locally',
      aiApps && aiAppKinds
        ? [
            ...(counted(aiAppKinds) ?? []),
            {
              key: 'none',
              count:
                aiApps.local_developers == null ||
                aiApps.ai_app_developers == null
                  ? null
                  : aiApps.local_developers - aiApps.ai_app_developers,
            },
          ]
        : null,
      aiApps?.local_developers,
      {
        label: (key) => AI_APP_NAMES[key] ?? null,
        otherLabel: 'Other AI apps',
      },
    ),
    templates: breakdown(
      'templates',
      'new projects from create-tina-app',
      counted(templates),
      newProjects?.new_projects,
      {
        label: (key) => TEMPLATE_NAMES[key] ?? null,
        otherLabel: 'Other starters',
      },
    ),
    github,
  };

  return {
    generatedAt: new Date().toISOString(),
    windowDays: STATS_WINDOW_DAYS,
    groups: [
      {
        id: 'editing',
        title: 'Editing',
        stats: [
          telemetryCount(
            'editors',
            editing?.editors,
            'people saved a change on a live TinaCMS site',
            `${LIVE_SITES_ONLY} Counted once per browser.`,
          ),
          telemetryCount(
            'live-sites',
            editing?.live_sites,
            'live sites had a change saved',
            LIVE_SITES_ONLY,
          ),
          telemetryValue(
            'countries',
            'count',
            publishDistinct(editing?.countries, editing?.editors),
            'countries those editors are in',
            'Location estimated from IP address.',
          ),
          telemetryValue(
            'english',
            'percent',
            publishShare(editing?.english_editors, editing?.editors),
            'of editors browse in English',
            otherLanguages(editing?.languages, editing?.editors),
          ),
          telemetryValue(
            'desktop',
            'percent',
            publishShare(editing?.desktop_editors, editing?.editors),
            'of editors use a desktop',
            'Some iPads report as desktops.',
          ),
          telemetryCount(
            'images',
            images?.uploaders >= 50 ? images?.images : null,
            'images uploaded through the media manager',
            LIVE_SITES_ONLY,
          ),
        ],
      },
      {
        id: 'building',
        title: 'Building',
        stats: [
          telemetryCount(
            'commits',
            commits?.commits,
            'commits to GitHub through TinaCloud',
            'Excludes commits from the SSW Consulting Team.',
          ),
          telemetryCount(
            'projects',
            commits?.projects,
            'TinaCloud projects committed content',
            'Excludes the SSW Consulting Team’s own projects.',
          ),
          telemetryValue(
            'astro',
            'percent',
            publishShare(newProjects?.astro, newProjects?.new_projects),
            'of new TinaCMS projects start with Astro',
            'Projects created with create-tina-app. Excludes automated test runs.',
          ),
          telemetryValue(
            'ai-apps',
            'percent',
            publishShare(aiApps?.ai_app_developers, aiApps?.local_developers),
            'of developers running TinaCMS locally open it in an AI app',
            'Claude, Cursor, Codex, Antigravity and Windsurf, read from the browser’s user agent.',
          ),
        ],
      },
      {
        id: 'hosting',
        title: 'Hosting',
        stats: [
          telemetryValue(
            'tinacloud',
            'percent',
            publishShare(backend?.tinacloud_sites, backend?.live_sites),
            'of live TinaCMS sites run on TinaCloud',
            'Live sites that saved a change. The rest self-host their TinaCMS backend.',
          ),
          telemetryValue(
            'cloudflare',
            'percent',
            publishShare(hosting?.cloudflare_sites, hosting?.platform_sites),
            'of sites on a hosting platform’s address are on Cloudflare',
            'Only counts live sites on a host’s own address, like vercel.app or pages.dev.',
          ),
        ],
      },
      {
        id: 'public',
        title: 'Public numbers',
        stats: [
          ...NPM_PACKAGES.map(
            (name, i): LiveStat => ({
              id: `npm-${name}`,
              unit: 'count',
              value: downloads[i] as number | null,
              atLeast: false,
              meaning: `npm downloads of ${name}`,
              source: 'npm',
              sourceUrl: `https://www.npmjs.com/package/${name}`,
            }),
          ),
          {
            id: 'github-stars',
            unit: 'count',
            value: stars as number | null,
            atLeast: false,
            meaning: `GitHub stars on ${GITHUB_REPO}`,
            whoCounted: 'All time.',
            source: 'GitHub',
            sourceUrl: `https://github.com/${GITHUB_REPO}`,
          },
        ],
      },
    ],
    charts,
  };
}

const DEVICE_NAMES: Record<string, string> = {
  desktop: 'Desktop',
  mobile: 'Phone',
  tablet: 'Tablet',
};

const PLATFORM_NAMES: Record<string, string> = {
  vercel: 'Vercel',
  cloudflare: 'Cloudflare',
  netlify: 'Netlify',
  'github-pages': 'GitHub Pages',
  azure: 'Azure',
  aws: 'AWS',
};

const BACKEND_NAMES: Record<string, string> = {
  tinacloud: 'TinaCloud',
  'self-hosted': 'Self-hosted',
};

const AI_APP_NAMES: Record<string, string> = {
  claude: 'Claude',
  cursor: 'Cursor',
  codex: 'Codex',
  antigravity: 'Antigravity',
  windsurf: 'Windsurf',
  none: 'No AI app',
};

const TEMPLATE_NAMES: Record<string, string> = {
  'tina-astro-starter': 'Astro',
  'tina-nextjs-starter': 'Next.js',
  'tina-hugo-starter': 'Hugo',
  'tina-remix-starter': 'Remix',
  tinasaurus: 'Docusaurus',
  basic: 'Basic',
  'tina-docs': 'Tina Docs',
};

function regionName(code: string): string | null {
  return displayName('region', code.toUpperCase());
}

function languageName(code: string): string | null {
  return displayName('language', code.toLowerCase());
}

function displayName(type: 'region' | 'language', code: string): string | null {
  try {
    const name = new Intl.DisplayNames(['en'], { type }).of(code);
    return name && name !== code ? name : null;
  } catch {
    return null;
  }
}

function counted(rows: HogQLGroupRow[] | null): CountedKind[] | null {
  return rows
    ? rows.map((row) => ({ key: row.key, count: row.values.n }))
    : null;
}

function breakdown(
  id: string,
  of: string,
  parts: CountedKind[] | null,
  whole: number | null | undefined,
  options: Parameters<typeof publishBreakdown>[2],
): LiveBreakdown | null {
  // A failed query is unknown, not an empty list: that would read "Other 100%".
  const slices = parts && publishBreakdown(parts, whole, options);
  return slices?.length ? { id, of, slices, source: 'PostHog' } : null;
}

function dailySeries(
  id: string,
  label: string,
  rows: HogQLGroupRow[] | null,
  column: string,
): LiveSeries | null {
  if (!rows?.length) {
    return null;
  }
  return {
    id,
    label,
    atLeast: true,
    points: publishSeries(
      rows.map((row) => ({ date: row.key, count: row.values[column] })),
    ),
    source: 'PostHog',
  };
}

function npmSeries(
  perPackage: (SeriesPoint[] | null)[],
  shape: (days: SeriesPoint[]) => SeriesPoint[],
): LiveSeries[] {
  return NPM_PACKAGES.flatMap((name, i): LiveSeries[] => {
    const days = perPackage[i];
    return days?.length
      ? [
          {
            id: `npm-${name}`,
            label: name,
            atLeast: false,
            points: shape(days),
            source: 'npm',
          },
        ]
      : [];
  });
}
