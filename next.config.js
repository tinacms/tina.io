const MonacoWebpackPlugin = require('monaco-editor-webpack-plugin');
const redirects = require('./content/settings/config.json')?.redirects || [];
const withSvgr = require('next-svgr');

require('dotenv').config();

const isStatic = process.env.EXPORT_MODE === 'static';

const TINA_DOCS_URL = 'https://tina-docs-zeta-one.vercel.app';
const TINA_DOCS_LANDING_URL = 'https://tina-docs-landing.vercel.app';
const GEO_URL =
  process.env.GEO_URL || 'https://tinacms-geo-lead-capture-xi.vercel.app';
const DOCS_UPSTREAM_URL = process.env.DOCS_UPSTREAM_URL?.replace(/\/$/, '');
// Keep in step with EN_ORIGIN in utils/i18n/domains.ts (TypeScript, so it
// can't be required from this file).
const SITE_ORIGIN = 'https://tina.io';

/**
 * @type {import('next').NextConfig}
 */
const extraConfig = {};

if (isStatic) {
  console.log('Exporting static site');
  extraConfig.output = 'export';
}

const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

const dummyMailchimpEndpoint =
  'https://theDomainHere.us18.list-manage.com/subscribe/post?u=1512315231252&amp;id=0asd21t12e1';

const config = {
  ...extraConfig,
  experimental: {
    forceSwcTransforms: true,
  },
  compiler: {
    styledComponents: true,
  },
  outputFileTracing: false,
  images: {
    unoptimized: process.env.UNOPTIMIZED_IMAGES === 'true',
    // Cache optimized images for 31 days. Next.js defaults to 60s, which
    // causes the optimizer to re-fetch and re-write variants constantly
    // (the dominant Image Optimization cost was cache writes, not transforms).
    minimumCacheTTL: 2678400,
    // Drop the 3840px (4K) variant: it doubles the transform/cache cost of
    // every image for a rare case, and Next falls back to 2048px gracefully.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'assets.tina.io',
        port: '',
      },
    ],
  },

  async rewrites() {
    // beforeFiles: wins over the local app/docs routes.
    const docsUpstreamRewrites = DOCS_UPSTREAM_URL
      ? [
          { source: '/docs', destination: `${DOCS_UPSTREAM_URL}/docs` },
          {
            source: '/docs/:path*',
            destination: `${DOCS_UPSTREAM_URL}/docs/:path*`,
          },
          { source: '/zh/docs', destination: `${DOCS_UPSTREAM_URL}/docs/zh` },
          {
            source: '/zh/docs/:path*',
            destination: `${DOCS_UPSTREAM_URL}/docs/zh/:path*`,
          },
        ]
      : [];

    return {
      beforeFiles: [
        ...docsUpstreamRewrites,
        { source: '/p/e', destination: 'https://plausible.io/api/event' },
      ],
      afterFiles: [
        // Your existing site routes
        { source: '/', destination: '/home' },
        { source: '/:locale(en|zh)', destination: '/:locale/home' },

        // Docs
        {
          source: '/tinadocs/docs',
          destination: `${TINA_DOCS_URL}/tinadocs/docs`,
        },
        {
          source: '/tinadocs/api/:path*',
          destination: `${TINA_DOCS_URL}/tinadocs/api/:path*`,
        },
        {
          source: '/tinadocs/docs/:path*',
          destination: `${TINA_DOCS_URL}/tinadocs/docs/:path*`,
        },
        {
          source: '/tinadocs/docsassets/:path*',
          destination: `${TINA_DOCS_URL}/tinadocs/docsassets/:path*`,
        },
        // Docs - Search functionality - Pagefind
        {
          source: '/tinadocs/_next/static/pagefind/:path*',
          destination: `${TINA_DOCS_URL}/tinadocs/_next/static/pagefind/:path*`,
        },
        // Docs - Sitemap
        {
          source: '/tinadocs/doc/sitemap.xml',
          destination: `${TINA_DOCS_URL}/tinadocs/doc/sitemap.xml`,
        },

        // Landing Page - Specific patterns first
        {
          source: '/tinadocs',
          destination: `${TINA_DOCS_LANDING_URL}/tinadocs`,
        },
        {
          source: '/tinadocs/landing/:path*',
          destination: `${TINA_DOCS_LANDING_URL}/tinadocs/landing/:path*`,
        },
        // Catch-all for remaining tinadocs paths
        {
          source: '/tinadocs/:path*',
          destination: `${TINA_DOCS_LANDING_URL}/tinadocs/:path*`,
        },

        // AI Search Readiness tool (separate deployment: tinacms/tinacms-geo-lead-capture)
        { source: '/geo', destination: `${GEO_URL}/geo` },
        { source: '/geo/:path*', destination: `${GEO_URL}/geo/:path*` },

        // Admin passthrough (yours)
        { source: '/admin', destination: '/admin/index.html' },
      ],
    };
  },

  env: {
    MAILCHIMP_ADDRESS: process.env.MAILCHIMP_ADDRESS || dummyMailchimpEndpoint,
    HUBSPOT_TEAMS_FORM_ID: process.env.HUBSPOT_TEAMS_FORM_ID,
    HUBSPOT_PORTAL_ID: process.env.HUBSPOT_PORTAL_ID,
    GTM_ID: process.env.GTM_ID,
    SSW_GTM_ID: process.env.SSW_GTM_ID,
  },

  async headers() {
    // The site and its API routes are same-origin only. Leaving the CORS header
    // out is not enough on Vercel, which adds `Access-Control-Allow-Origin: *`
    // to static files and prerendered pages that don't set one, so name our
    // own origin instead. Same-origin requests ignore the header, so pages on
    // tinaio.cn and preview deployments load as before. This also covers the
    // deployments proxied under /docs, /tinadocs and /geo.
    const frameAncestors = "frame-ancestors 'self'";
    const headers = [
      { key: 'Access-Control-Allow-Origin', value: SITE_ORIGIN },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Content-Security-Policy', value: frameAncestors },
    ];
    if (process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview') {
      headers.push({ key: 'X-Robots-Tag', value: 'noindex' });
    }

    // The one deliberate exception. TinaDocs sites (tinacms/tina-docs-demo and
    // every site built from that starter) call this read-only endpoint from
    // the browser on their own domains, so it has to allow any origin. It
    // returns GitHub commit metadata for the repo the caller names and reads
    // no cookies or credentials from the browser.
    const publicReadCorsHeaders = [
      { key: 'Access-Control-Allow-Origin', value: '*' },
      { key: 'Access-Control-Allow-Methods', value: 'GET, OPTIONS' },
      { key: 'Access-Control-Allow-Headers', value: 'Accept, Content-Type' },
    ];

    // The blog's comment widget runs in an iframe on giscus.app and loads this
    // stylesheet (GISCUS_THEME_URL) with crossorigin="anonymous", so the
    // browser drops the theme unless giscus.app is allowed to read it.
    const giscusThemeCorsHeaders = [
      { key: 'Access-Control-Allow-Origin', value: 'https://giscus.app' },
    ];

    // An SVG opened on its own is a document, and any script in it runs on
    // tina.io. Logos and diagrams never need script, so block it for every
    // .svg: files added by hand, and anything that got past the partner
    // form's sanitiser (#5040). SVGs in <img> never run script, so pages are
    // unaffected. Repeats frame-ancestors because this replaces the catch-all
    // header rather than adding to it.
    const svgHeaders = [
      {
        key: 'Content-Security-Policy',
        value: `${frameAncestors}; script-src 'none'`,
      },
    ];

    // Order matters: when two rules set the same header, the later one wins.
    return [
      { source: '/:path*', headers },
      { source: '/:path*.svg', headers: svgHeaders },
      { source: '/api/github-metadata', headers: publicReadCorsHeaders },
      { source: '/giscus-light-theme.css', headers: giscusThemeCorsHeaders },
    ];
  },

  async redirects() {
    return [
      // keep URLs clean
      { source: '/home', destination: '/', permanent: true },
      {
        source: '/:locale(en|zh)/home',
        destination: '/:locale',
        permanent: true,
      },
      {
        source: '/discord',
        destination: 'https://discord.com/invite/zumN63Ybpf',
        permanent: true,
      },
      // existing redirects from JSON
      ...redirects.map((redirect) => ({
        source: redirect.source,
        destination: redirect.destination,
        permanent: redirect.permanent,
      })),
    ];
  },

  webpack(config, { dev }) {
    config.module.rules.push({ test: /\.md$/, use: 'raw-loader' });
    config.resolve.fallback = { ...config.resolve.fallback, fs: 'empty' };

    // Opt-in escape hatch for low-RAM machines. Disabling webpack's persistent
    // cache drops the dev server's peak memory on a cold homepage compile from
    // ~8.7GB to ~7.6GB, at the cost of ~13s on each dev-server restart (the
    // cache is no longer reused). Cold compile time is unchanged.
    // Off by default; set LOW_MEMORY=true in your local .env to enable.
    if (dev && process.env.LOW_MEMORY === 'true') {
      config.cache = false;
    }

    config.plugins.push(
      new MonacoWebpackPlugin({
        languages: ['javascript', 'typescript', 'html', 'css', 'json'],
        filename: 'static/[name].worker.js',
      }),
    );

    return config;
  },
};

module.exports = withBundleAnalyzer(withSvgr(config));
