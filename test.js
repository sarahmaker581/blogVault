'use strict';

const assert = require('node:assert/strict');
const { buildVault } = require('./index.js');

// Pure tests: no files, clocks, or environment-dependent ordering.
const input = Object.freeze([
  Object.freeze({ slug: 'second', title: ' Second ', body: 'Two' }),
  Object.freeze({ slug: 'first', title: 'First', body: 'One' })
]);
const expected = {
  version: 1,
  posts: [
    { slug: 'first', title: 'First', body: 'One' },
    { slug: 'second', title: 'Second', body: 'Two' }
  ]
};
assert.deepEqual(buildVault(input), expected);
assert.deepEqual(buildVault([]), { version: 1, posts: [] });
assert.equal(input[0].title, ' Second ');
assert.notStrictEqual(buildVault(input).posts[0], input[1]);
assert.throws(() => buildVault(null), /Expected an array/);
for (const post of [null, {}, { slug: '../bad', title: 'Bad', body: '' },
  { slug: 'valid', title: ' ', body: '' },
  { slug: 'valid', title: 'Title', body: 7 }]) {
  assert.throws(() => buildVault([post]), /Each post needs/);
}
assert.throws(() => buildVault([input[0], input[0]]), /Duplicate slug/);

// Sparse inputs must not silently become null entries when serialized.
for (const posts of [new Array(1), [input[0], , input[1]]]) {
  Object.freeze(posts);
  assert.throws(() => buildVault(posts), {
    name: 'TypeError',
    message: 'Each post needs a slug, nonempty title, and body'
  });
}
console.log('blogVault tests passed');
