import client from 'tina/__generated__/client';

export async function fetchReportSlugs(): Promise<string[]> {
  const slugs: string[] = [];
  let hasNextPage = true;
  let after: string | null = null;

  while (hasNextPage) {
    const connection = (await client.queries.reportSlugs({ after })).data
      .reportConnection;
    for (const edge of connection.edges ?? []) {
      const filename = edge?.node?._sys.filename;
      if (filename) {
        slugs.push(filename);
      }
    }
    hasNextPage = connection.pageInfo.hasNextPage;
    after = connection.pageInfo.endCursor;
  }
  return slugs;
}

let slugSet: Promise<Set<string>> | null = null;

// Fetched once per warm instance; a failed fetch is evicted so the next request retries.
export function reportSlugSet(): Promise<Set<string>> {
  if (!slugSet) {
    const pending = fetchReportSlugs().then((slugs) => new Set(slugs));
    slugSet = pending;
    pending.catch(() => {
      slugSet = null;
    });
  }
  return slugSet;
}
