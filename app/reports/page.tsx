import settings from '@/content/settings/config.json';
import { getSeo } from '@/utils/metadata/getSeo';
import {
  REPORTS_BASE_PATH,
  REPORTS_STRINGS,
} from '@/utils/reports/reportsSection';
import ReportsPaginationPage from './page/[page_index]/page';

export function generateMetadata() {
  return getSeo({
    title: 'TinaCMS Reports',
    description: REPORTS_STRINGS.metaDescription,
    canonicalUrl: `${settings.siteUrl}${REPORTS_BASE_PATH}`,
  });
}

export default async function ReportsPage() {
  return await ReportsPaginationPage({ params: { page_index: '1' } });
}
