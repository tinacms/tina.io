// Report OG image, served the same way as the blog's (see app/blog/og).

import { renderBlogOgImage } from 'utils/og/blogOgImage';
import { getReport } from 'utils/reports/getReport';
import { reportSlugSet } from 'utils/reports/reportSlugs';

export const dynamic = 'force-static';
export const dynamicParams = true;
export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

export async function GET(
  _request: Request,
  { params }: { params: { slug: string[] } },
) {
  const slugPath = params.slug.join('/');
  if (!(await reportSlugSet()).has(slugPath)) {
    return new Response(null, { status: 404 });
  }
  const { post } = await getReport(slugPath);
  if (!post) {
    return new Response(null, { status: 404 });
  }
  return renderBlogOgImage({
    title: post.title,
    author: post.author,
    seed: slugPath,
  });
}
