import matter from 'gray-matter';

const fg = require('fast-glob');
var fs = require('node:fs');
var path = require('node:path');

// Reads one collection's MDX files. `basePath` is the public URL the posts live under.
async function fetchPostsFrom(contentDir: string, basePath: string) {
  const directory = path.resolve(contentDir);
  const files = await fg(`${directory}/**/*.mdx`);

  return files.map((fileName) => {
    const fullPath = path.resolve(directory, fileName);

    const slug = path
      .relative(directory, fullPath)
      .split('.')
      .slice(0, -1)
      .join('.');

    const file = fs.readFileSync(fullPath);
    const post = matter(file);
    return {
      data: { ...post.data, slug, path: `${basePath}/${slug}` },
      content: post.content,
    };
  });
}

export async function fetchBlogs() {
  return fetchPostsFrom('./content/blog', '/blog');
}

export async function fetchReports() {
  return fetchPostsFrom('./content/reports', '/reports');
}

export async function fetchRelevantBlogs() {
  const blogs = await fetchBlogs();
  return blogs.filter(
    (post) =>
      new Date(post.data.date).getTime() >= new Date('2021-04-01').getTime(),
  );
}

/** Blog posts and reports together, for the RSS feed and the search index. */
export async function fetchRelevantPosts() {
  return [...(await fetchRelevantBlogs()), ...(await fetchReports())];
}
