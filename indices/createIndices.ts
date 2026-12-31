require('dotenv').config();

import { algoliasearch, type SearchClient } from 'algoliasearch';

import { fetchRelevantPosts } from '../data-api/fetchBlogs';
import { stripMarkdown } from '../utils/blog_helpers';

const mapContentToIndex = async ({
  content,
  ...obj
}: Partial<{
  data: { slug: string; path: string; title: string };
  content: string;
}>): Promise<
  {
    excerpt: string;
    objectID: string;
    slug: string;
    path: string;
    title: string;
  }[]
> => {
  //Break up the indexes to keep them within the algolia size limit
  //TODO, a smarter regex might be better here, but this seems to work.
  const paragraphs = (content || '')
    .replaceAll('## ', '__BREAKINDEX__')
    .split('__BREAKINDEX__');

  const data = await Promise.all(
    paragraphs.map(async (paragraph, i) => {
      const excerpt = await stripMarkdown(paragraph);

      if (excerpt) {
        return {
          slug: obj.data.slug,
          path: obj.data.path,
          excerpt,
          title: obj.data.title,
          // Blog ids stay as they were; reports get a prefix so a shared slug can't collide.
          objectID: obj.data.path.startsWith('/blog/')
            ? `${obj.data.slug}_${i}`
            : `${obj.data.path.slice(1)}_${i}`,
        };
      }
    }),
  );
  return data.filter((item) => item);
};

const saveIndex = async (
  client: SearchClient,
  indexName: string,
  data: any,
) => {
  try {
    var initial = (await client.searchSingleIndex({ indexName })).nbHits;
    await client.replaceAllObjects({ indexName, objects: data });
    await client.setSettings({
      indexSettings: {
        attributesToSnippet: ['excerpt:50'],
        distinct: true,
      },
      indexName,
    });
    const after = (await client.searchSingleIndex({ indexName })).nbHits;
    const diff = after - initial;
    if (diff > 0) {
      console.log(`${indexName}: added ${diff} entries`);
    }
    if (diff < 0) {
      console.log(`${indexName}: removed ${Math.abs(diff)} entries`);
    }
  } catch (error) {
    console.log(error);
  }
};

const createIndices = async () => {
  const client = algoliasearch(
    process.env.ALGOLIA_APP_ID,
    process.env.ALGOLIA_ADMIN_KEY,
  );

  // Blog posts and reports share one index; each entry carries its own path.
  const posts = await fetchRelevantPosts();
  await saveIndex(
    client,
    'Tina-Blogs-Next',
    (await Promise.all(posts.map(mapContentToIndex))).flat(),
  );
};

createIndices()
  .then(() => {
    console.log('indices created');
  })
  .catch((e) => {
    console.error(e);
    process.kill(1);
  });
