// utils/blog/getBlogIndexPosts.ts
import { glob } from 'fast-glob';
import { notFound } from 'next/navigation';
import client from 'tina/__generated__/client';
import { LOCALE_ROUTE_CONFIG, type Locale } from 'utils/i18n/localeRouteConfig';

export const POSTS_PER_PAGE = 8;

type Edges<T> = ReadonlyArray<T | null> | null | undefined;

/** How to read one collection's posts, so other collections can share the blog's paging. */
export interface PostIndexSource {
  /** Directory globbed for the post count, e.g. './content/blog/' */
  contentDir: string;
  fetchCursors: (vars: {
    first: number;
    sort: string;
  }) => Promise<Edges<{ cursor: string }>>;
  fetchPage: (vars: {
    first: number;
    after: string | null;
    sort: string;
  }) => Promise<Edges<{ node?: any }>>;
}

function blogIndexSource(locale: Locale): PostIndexSource {
  return {
    contentDir: LOCALE_ROUTE_CONFIG[locale].blogContentDir,
    fetchCursors: async (vars) =>
      locale === 'zh'
        ? (await client.queries.postZhCursors(vars))?.data?.postZhConnection
            ?.edges
        : (await client.queries.postCursors(vars))?.data?.postConnection?.edges,
    fetchPage: async (vars) =>
      locale === 'zh'
        ? (await client.queries.postZhPage(vars))?.data?.postZhConnection?.edges
        : (await client.queries.postPage(vars))?.data?.postConnection?.edges,
  };
}

export async function getIndexStaticParams(contentDir: string) {
  const files = await glob(`${contentDir}**/*.mdx`);
  const numFiles = Math.ceil(files.length / POSTS_PER_PAGE);
  return Array.from(Array(numFiles).keys()).map((page) => ({
    page_index: (page + 1).toString(),
  }));
}

export async function getBlogIndexStaticParams(locale: Locale) {
  return getIndexStaticParams(LOCALE_ROUTE_CONFIG[locale].blogContentDir);
}

export async function getIndexPosts(
  source: PostIndexSource,
  pageIndexParam: string,
) {
  const posts = await glob(`${source.contentDir}**/*.mdx`);
  const numPages = Math.ceil(posts.length / POSTS_PER_PAGE);
  const pageIndex = parseInt(pageIndexParam, 10) || 1;
  const startIndex = (pageIndex - 1) * POSTS_PER_PAGE;

  // Tina sorts oldest first, but the page shows newest first. Read the cursors
  // once, then read only the posts this page shows.
  let cursors: string[] = [];
  try {
    const edges = await source.fetchCursors({
      first: posts.length,
      sort: 'date',
    });
    cursors = (edges ?? []).map((edge) => edge?.cursor ?? '');
  } catch (err) {
    console.error('Error fetching post cursors:', err);
    notFound();
  }

  const total = cursors.length;
  const count = Math.min(POSTS_PER_PAGE, total - startIndex);
  if (count <= 0) {
    return { pageIndex, numPages, posts: [] };
  }
  const firstOnPage = total - startIndex - count;
  const after = firstOnPage > 0 ? cursors[firstOnPage - 1] : null;

  let pagePosts = [];
  try {
    const edges = await source.fetchPage({ first: count, after, sort: 'date' });
    pagePosts = (edges ?? [])
      .map((edge) => edge?.node)
      .filter(Boolean)
      .reverse();
  } catch (err) {
    console.error('Error fetching posts for page:', err);
    notFound();
  }

  return { pageIndex, numPages, posts: pagePosts };
}

export async function getBlogIndexPosts(
  locale: Locale,
  pageIndexParam: string,
) {
  return getIndexPosts(blogIndexSource(locale), pageIndexParam);
}
