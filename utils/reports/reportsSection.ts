// One place for the Reports wording and paths, which reuse the blog layout.
export const REPORTS_CONTENT_DIR = './content/reports/';
export const REPORTS_BASE_PATH = '/reports';

export const REPORTS_STRINGS = {
  heading: 'Reports',
  pagination: 'Report pages',
  metaTitle: (pageIndex: number) => `TinaCMS Reports - Page ${pageIndex}`,
  metaDescription:
    'Reports from the TinaCMS team: findings, numbers and what we learned.',
};

export const REPORTS_SECTION = {
  heading: REPORTS_STRINGS.heading,
  pagination: REPORTS_STRINGS.pagination,
  basePath: REPORTS_BASE_PATH,
};

export const REPORTS_CRUMB = {
  label: REPORTS_STRINGS.heading,
  href: REPORTS_BASE_PATH,
};

export function reportOgImagePath(slugPath: string): string {
  return `${REPORTS_BASE_PATH}/og/${slugPath}`;
}
