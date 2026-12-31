import { runHogQL } from './posthog';
import {
  fetchGitHubStars,
  fetchNpmDownloads,
  GITHUB_REPO,
  NPM_PACKAGES,
} from './publicSources';
import { publishCount, publishDistinct, publishShare } from './publish';
import {
  AI_APPS_QUERY,
  BACKEND_QUERY,
  COMMITS_QUERY,
  EDITING_QUERY,
  HOSTING_QUERY,
  IMAGES_QUERY,
  NEW_PROJECTS_QUERY,
  STATS_WINDOW_DAYS,
} from './queries';
import type { LiveStat, LiveStats } from './types';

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
    stars,
    ...downloads
  ] = await Promise.all([
    runHogQL(EDITING_QUERY),
    runHogQL(COMMITS_QUERY),
    runHogQL(NEW_PROJECTS_QUERY),
    runHogQL(AI_APPS_QUERY),
    runHogQL(HOSTING_QUERY),
    runHogQL(BACKEND_QUERY),
    runHogQL(IMAGES_QUERY),
    fetchGitHubStars(),
    ...NPM_PACKAGES.map(fetchNpmDownloads),
  ]);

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
  };
}
