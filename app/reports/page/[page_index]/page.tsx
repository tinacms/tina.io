import BlogIndexPageClient from 'components/blog/BlogIndexPageClient';
import {
  getReportIndexPosts,
  getReportIndexStaticParams,
} from 'utils/reports/getReportIndexPosts';
import {
  REPORTS_BASE_PATH,
  REPORTS_SECTION,
  REPORTS_STRINGS,
} from 'utils/reports/reportsSection';

export const dynamicParams = false;

export function generateStaticParams() {
  return getReportIndexStaticParams();
}

export function generateMetadata({
  params,
}: {
  params: { page_index: string };
}) {
  const pageIndex = parseInt(params.page_index, 10) || 1;
  const title = REPORTS_STRINGS.metaTitle(pageIndex);
  const description = REPORTS_STRINGS.metaDescription;
  const url = `https://tina.io${REPORTS_BASE_PATH}/page/${params.page_index}`;
  return {
    title,
    description,
    openGraph: { title, description, url },
  };
}

export default async function ReportsPaginationPage({
  params,
}: {
  params: { page_index: string };
}) {
  const { pageIndex, numPages, posts } = await getReportIndexPosts(
    params.page_index,
  );
  return (
    <BlogIndexPageClient
      currentPageIndexNumber={pageIndex}
      postsForPageIndex={posts}
      numberOfPages={numPages}
      locale="en"
      section={REPORTS_SECTION}
    />
  );
}
