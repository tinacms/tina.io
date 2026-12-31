import BlogPageClient from 'components/blog/BlogPageClient';
import { notFound } from 'next/navigation';
import { getExcerpt } from 'utils/getExcerpt';
import { getReport } from 'utils/reports/getReport';
import { fetchReportSlugs } from 'utils/reports/reportSlugs';
import {
  REPORTS_BASE_PATH,
  REPORTS_CRUMB,
  reportOgImagePath,
} from 'utils/reports/reportsSection';
import settings from '@/content/settings/config.json';
import { getSeo } from '@/utils/metadata/getSeo';

export const dynamicParams = false;

export async function generateStaticParams() {
  try {
    const slugs = await fetchReportSlugs();
    return slugs.map((slug) => ({ slug: [slug] }));
  } catch (error) {
    console.error('Error during static params generation:', error);
    notFound();
  }
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string[] };
}) {
  const slugPath = params.slug.join('/');
  const { post } = await getReport(slugPath);
  if (!post) {
    console.warn(`No metadata found for report: ${slugPath}`);
    return notFound();
  }
  // ~120 chars keeps og:description under the ~125 social-preview cutoff
  const excerpt = getExcerpt(post.body, 120);
  return getSeo({
    title: `${post.title} | TinaCMS Reports`,
    description: excerpt,
    canonicalUrl: `${settings.siteUrl}${REPORTS_BASE_PATH}/${slugPath}`,
    ogImage: reportOgImagePath(slugPath),
  });
}

export default async function ReportPage({
  params,
}: {
  params: { slug: string[] };
}) {
  const slugPath = params.slug.join('/');
  try {
    const { post, query, variables } = await getReport(slugPath);
    if (!post) {
      console.warn(`No report found for slug: ${slugPath}`);
      return notFound();
    }
    return (
      <BlogPageClient
        data={{ post }}
        variables={variables}
        query={query}
        locale="en"
        slugPath={slugPath}
        section={REPORTS_CRUMB}
      />
    );
  } catch (error) {
    console.error(`Error fetching report for slug: ${slugPath}`, error);
    return notFound();
  }
}
