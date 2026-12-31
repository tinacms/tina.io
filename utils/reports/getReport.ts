import client from 'tina/__generated__/client';
import { buildPost } from 'utils/blog/getBlogPost';

export async function getReport(slugPath: string) {
  const res = await client.queries.getExpandedReportDocument({
    relativePath: `${slugPath}.mdx`,
  });
  const fetched = res.data.post;
  return {
    post: fetched ? buildPost(fetched) : null,
    query: res.query,
    variables: res.variables,
  };
}
