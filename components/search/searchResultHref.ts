/** Link for a search hit. Older index entries have no `path` and are blog posts. */
export function searchResultHref(item: { slug: string; path?: string }) {
  return item.path || `/blog/${item.slug}`;
}
