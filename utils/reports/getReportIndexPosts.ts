import client from 'tina/__generated__/client';
import {
  getIndexPosts,
  getIndexStaticParams,
  type PostIndexSource,
} from 'utils/blog/getBlogIndexPosts';
import { REPORTS_CONTENT_DIR } from './reportsSection';

const reportIndexSource: PostIndexSource = {
  contentDir: REPORTS_CONTENT_DIR,
  fetchCursors: async (vars) =>
    (await client.queries.reportCursors(vars))?.data?.reportConnection?.edges,
  fetchPage: async (vars) =>
    (await client.queries.reportPage(vars))?.data?.reportConnection?.edges,
};

export function getReportIndexStaticParams() {
  return getIndexStaticParams(REPORTS_CONTENT_DIR);
}

export function getReportIndexPosts(pageIndexParam: string) {
  return getIndexPosts(reportIndexSource, pageIndexParam);
}
