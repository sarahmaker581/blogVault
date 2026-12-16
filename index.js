'use strict';

/** @typedef {{slug: string, title: string, body: string}} Post */

/**
 * Build a sorted snapshot without changing the input.
 * @param {Post[]} posts
 * @returns {{version: number, posts: Post[]}}
 */
function buildVault(posts) {
  if (!Array.isArray(posts)) throw new TypeError('Expected an array of posts');
  const seen = new Set();
  // Visit empty slots too, so sparse arrays fail post validation.
  const entries = Array.from(posts, (post) => {
    if (!post || typeof post !== 'object' ||
        typeof post.slug !== 'string' ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug) ||
        typeof post.title !== 'string' || !post.title.trim() ||
        typeof post.body !== 'string') {
      throw new TypeError('Each post needs a slug, nonempty title, and body');
    }
    if (seen.has(post.slug)) throw new Error(`Duplicate slug: ${post.slug}`);
    seen.add(post.slug);
    return { slug: post.slug, title: post.title.trim(), body: post.body };
  });
  entries.sort((a, b) => a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0);
  return { version: 1, posts: entries };
}

module.exports = { buildVault };

if (require.main === module) {
  try {
    const input = require('node:fs').readFileSync(0, 'utf8');
    process.stdout.write(JSON.stringify(buildVault(JSON.parse(input)), null, 2) + '\n');
  } catch (error) {
    process.stderr.write(`blogVault: ${error.message}\n`);
    process.exitCode = 1;
  }
}
