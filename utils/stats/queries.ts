// HogQL behind the live figures on /stats. Each query reads the last
// STATS_WINDOW_DAYS days of the TinaCloud PostHog project and returns
// aggregates only: no hosts, project IDs or people leave PostHog.
//
// The filters are the ones TinaCMS Wrapped 2026 used, so a figure here is the
// same measure as its Wrapped counterpart over a shorter window. Regexes are
// written with String.raw so each `\\.` reaches HogQL as an escaped dot.

export const STATS_WINDOW_DAYS = 30;

const WINDOW = `timestamp >= now() - INTERVAL ${STATS_WINDOW_DAYS} DAY`;

const HOST = `lower(coalesce(properties.$host, ''))`;

/** Local development: localhost, loopback and private network addresses. */
const LOCAL_HOST = String.raw`^(localhost|127\\.|0\\.0\\.0\\.0|\\[?::1|192\\.168\\.|10\\.)`;

/** Local development, plus `.local` names and events with no host. */
const NOT_A_SITE = String.raw`^(localhost|127\\.|0\\.0\\.0\\.0|\\[?::1|192\\.168\\.|10\\.|.*\\.local$|$)`;

/** tina.io, the TinaCMS demos and SSW Consulting's own sites. */
const OWN_SITE = String.raw`(^|\\.)(tina\\.io|tinajs\\.io|ssw\\.com\\.au|ssw\\.com)$|tinacms|ssw`;

/** Branch and pull request previews on Vercel, Netlify and Cloudflare. */
const PREVIEW = String.raw`-git-|^[a-z0-9-]+-[a-z0-9]{9}-[a-z0-9-]+\\.vercel\\.app$|^deploy-preview-|--.*\\.netlify\\.app$|^[0-9a-f]{8}\\.[^.]+\\.pages\\.dev$`;

/** Commits to the TinaCMS and SSW Consulting organisations' own repos. */
const OWN_COMMIT = String.raw`github\\.com/(tinacms|sswconsulting|ssw)|@ssw\\.|@tina\\.io|^(tinacms|sswconsulting)/`;

/** AI coding apps, read from the raw user agent of the local admin. */
const AI_APP = 'Claude/|Cursor/|(?i)codex|(?i)antigravity|(?i)windsurf';

/** Image uploads: every file in the upload is an image. */
const IMAGES_ONLY = '^((png|jpg|jpeg|webp|avif|gif|svg|heic)(,|$))+$';

const LIVE = `NOT match(${HOST}, '${NOT_A_SITE}|${OWN_SITE}')`;
const LIVE_NOT_PREVIEW = `NOT match(${HOST}, '${NOT_A_SITE}|${OWN_SITE}|${PREVIEW}')`;

/** People who saved a change on a live site, and where they are. */
export const EDITING_QUERY = `SELECT uniq(person_id) AS editors, uniqIf(h, NOT match(h, '${PREVIEW}')) AS live_sites, uniqIf(cc, cc != '') AS countries, uniqIf(lang, lang != '') AS languages, uniqIf(person_id, lang = 'en') AS english_editors, uniqIf(person_id, device = 'Desktop') AS desktop_editors FROM (SELECT person_id, ${HOST} AS h, coalesce(properties.$geoip_country_code, '') AS cc, coalesce(properties.$browser_language_prefix, '') AS lang, coalesce(properties.$device_type, '') AS device FROM events WHERE event = 'saved-content' AND ${WINDOW} AND ${LIVE})`;

/** Commits made through TinaCloud, without our own organisations. */
export const COMMITS_QUERY = `SELECT uniqIf(app, NOT own) AS projects, countIf(NOT own) AS commits FROM (SELECT properties.appID AS app, match(lower(concat(coalesce(toString(properties.repo), ''), ' ', coalesce(toString(properties.email), ''))), '${OWN_COMMIT}') AS own FROM events WHERE event = 'user-commited' AND ${WINDOW})`;

/**
 * New projects from create-tina-app. Runs from Linux on Ubuntu in the United
 * States are left out: most of them are a CI test matrix, not people.
 */
export const NEW_PROJECTS_QUERY = `SELECT count() AS new_projects, countIf(toString(properties.template) LIKE '%astro%') AS astro FROM events WHERE event = 'create-tina-app-finished' AND ${WINDOW} AND NOT (properties['os-platform'] = 'linux' AND properties.$geoip_country_code = 'US' AND properties['os-distro'] = 'Ubuntu')`;

/** Developers opening the admin locally, and how many do it in an AI app. */
export const AI_APPS_QUERY = `SELECT uniq(person_id) AS local_developers, uniqIf(person_id, match(toString(properties.$raw_user_agent), '${AI_APP}')) AS ai_app_developers FROM events WHERE event = 'tina-cms-started' AND ${WINDOW} AND match(coalesce(properties.$host, ''), '${LOCAL_HOST}')`;

/**
 * Live sites on a hosting platform's own address (vercel.app, netlify.app,
 * pages.dev, workers.dev and the rest). Each Netlify deploy and Cloudflare
 * subdomain counts once, as its site.
 */
export const HOSTING_QUERY = String.raw`SELECT uniqExactIf(site, platform != 'own') AS platform_sites, uniqExactIf(site, platform = 'cloudflare') AS cloudflare_sites FROM (SELECT multiIf(match(h, '\\.vercel\\.app$'), 'vercel', match(h, '\\.netlify\\.app$'), 'netlify', match(h, '\\.(pages|workers)\\.dev$'), 'cloudflare', match(h, '\\.github\\.io$|\\.azurestaticapps\\.net$|azurewebsites\\.net$|\\.(amplifyapp|cloudfront)\\.'), 'other', 'own') AS platform, multiIf(match(h, '\\.netlify\\.app$'), replaceRegexpOne(h, '^.*--', ''), match(h, '\\.(pages|workers)\\.dev$'), extract(h, '([^.]+\\.(pages|workers)\\.dev)$'), h) AS site FROM (SELECT ${HOST} AS h FROM events WHERE event = 'saved-content' AND ${WINDOW} AND ${LIVE_NOT_PREVIEW}))`;

/** Live sites that saved a change, by the backend their admin last reported. */
export const BACKEND_QUERY = `SELECT count() AS live_sites, countIf(backend = 'tinacloud') AS tinacloud_sites FROM (SELECT ${HOST} AS h, argMax(coalesce(toString(properties.backendType), ''), timestamp) AS backend FROM events WHERE event = 'tina-cms-started' AND ${WINDOW} AND ${LIVE_NOT_PREVIEW} AND ${HOST} IN (SELECT ${HOST} FROM events WHERE event = 'saved-content' AND ${WINDOW}) GROUP BY h)`;

/** Images uploaded through the media manager on live sites. */
export const IMAGES_QUERY = `SELECT sum(toFloat(properties.fileCount)) AS images, uniq(person_id) AS uploaders FROM events WHERE event = 'media-manager-content-uploaded' AND ${WINDOW} AND ${LIVE} AND match(lower(coalesce(toString(properties.fileType), '')), '${IMAGES_ONLY}')`;

// ─── Series and breakdowns for the charts ────────────────────────────────
// Each returns one row per day or per kind. The publishing rules still apply
// per row: a day or a slice resting on fewer than 50 is folded or hidden.
// Daily series cover whole UTC days only, so the first and last bars aren't
// half days.

const WHOLE_DAYS = `toDate(timestamp) >= today() - ${STATS_WINDOW_DAYS} AND toDate(timestamp) < today()`;

/** Editors and saves on live sites, per UTC day. */
export const DAILY_EDITING_QUERY = `SELECT toString(toDate(timestamp)) AS day, uniq(person_id) AS editors, count() AS saves FROM events WHERE event = 'saved-content' AND ${WHOLE_DAYS} AND ${LIVE} GROUP BY day ORDER BY day`;

/** Commits through TinaCloud, without our own organisations, per UTC day. */
export const DAILY_COMMITS_QUERY = `SELECT toString(toDate(timestamp)) AS day, countIf(NOT match(lower(concat(coalesce(toString(properties.repo), ''), ' ', coalesce(toString(properties.email), ''))), '${OWN_COMMIT}')) AS commits FROM events WHERE event = 'user-commited' AND ${WHOLE_DAYS} GROUP BY day ORDER BY day`;

/** Editors on live sites by country code. */
export const COUNTRIES_QUERY = `SELECT coalesce(properties.$geoip_country_code, '') AS kind, uniq(person_id) AS n FROM events WHERE event = 'saved-content' AND ${WINDOW} AND ${LIVE} GROUP BY kind ORDER BY n DESC LIMIT 25`;

/** Editors on live sites by browser language. */
export const LANGUAGES_QUERY = `SELECT coalesce(properties.$browser_language_prefix, '') AS kind, uniq(person_id) AS n FROM events WHERE event = 'saved-content' AND ${WINDOW} AND ${LIVE} GROUP BY kind ORDER BY n DESC LIMIT 25`;

/** Editors on live sites by device type. */
export const DEVICES_QUERY = `SELECT lower(coalesce(properties.$device_type, '')) AS kind, uniq(person_id) AS n FROM events WHERE event = 'saved-content' AND ${WINDOW} AND ${LIVE} GROUP BY kind ORDER BY n DESC`;

/** Live sites on a hosting platform's own address, by platform. */
export const PLATFORMS_QUERY = String.raw`SELECT platform AS kind, uniqExact(site) AS n FROM (SELECT multiIf(match(h, '\\.vercel\\.app$'), 'vercel', match(h, '\\.netlify\\.app$'), 'netlify', match(h, '\\.(pages|workers)\\.dev$'), 'cloudflare', match(h, '\\.github\\.io$'), 'github-pages', match(h, '\\.azurestaticapps\\.net$|azurewebsites\\.net$'), 'azure', match(h, '\\.(amplifyapp|cloudfront)\\.'), 'aws', 'own') AS platform, multiIf(match(h, '\\.netlify\\.app$'), replaceRegexpOne(h, '^.*--', ''), match(h, '\\.(pages|workers)\\.dev$'), extract(h, '([^.]+\\.(pages|workers)\\.dev)$'), h) AS site FROM (SELECT ${HOST} AS h FROM events WHERE event = 'saved-content' AND ${WINDOW} AND ${LIVE_NOT_PREVIEW})) WHERE platform != 'own' GROUP BY kind ORDER BY n DESC`;

/** Developers opening the admin locally in an AI app, by app. */
export const AI_APP_BREAKDOWN_QUERY = `SELECT multiIf(match(ua, 'Claude/'), 'claude', match(ua, 'Cursor/'), 'cursor', match(ua, '(?i)codex'), 'codex', match(ua, '(?i)antigravity'), 'antigravity', 'windsurf') AS kind, uniq(person_id) AS n FROM (SELECT person_id, toString(properties.$raw_user_agent) AS ua FROM events WHERE event = 'tina-cms-started' AND ${WINDOW} AND match(coalesce(properties.$host, ''), '${LOCAL_HOST}') AND match(toString(properties.$raw_user_agent), '${AI_APP}')) GROUP BY kind ORDER BY n DESC`;

/** New create-tina-app projects by starter template. */
export const TEMPLATES_QUERY = `SELECT lower(coalesce(toString(properties.template), '')) AS kind, count() AS n FROM events WHERE event = 'create-tina-app-finished' AND ${WINDOW} AND NOT (properties['os-platform'] = 'linux' AND properties.$geoip_country_code = 'US' AND properties['os-distro'] = 'Ubuntu') GROUP BY kind ORDER BY n DESC`;
