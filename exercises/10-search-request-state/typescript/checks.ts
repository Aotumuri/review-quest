import assert from 'node:assert/strict';

export const cases = {
  async success(load) {
    const { createSearch } = await load('search-flow.ts');
    const states = [];
    const search = createSearch({ async search(query) { return [query]; } }, (state) => states.push(state));
    await search('books');
    assert.deepEqual(states, [
      { status: 'loading', query: 'books' },
      { status: 'ready', query: 'books', items: ['books'] },
    ]);
  },
  async 'latest-request-fails'(load) {
    const { createSearch } = await load('search-flow.ts');
    const states = [];
    const search = createSearch({ async search() { throw Error('unavailable'); } }, (state) => states.push(state));
    await search('books');
    assert.deepEqual(states.at(-1), { status: 'error', query: 'books' });
  },
  async 'older-request-finishes-last'(load) {
    const { createSearch } = await load('search-flow.ts');
    const states = [];
    const answers = new Map();
    const search = createSearch({ search: (query) => new Promise((resolve) => answers.set(query, resolve)) },
      (state) => states.push(state));
    const first = search('book');
    const second = search('bookmark');
    answers.get('bookmark')(['current']);
    await second;
    answers.get('book')(['previous']);
    await first;
    assert.deepEqual(states.at(-1), { status: 'ready', query: 'bookmark', items: ['current'] });
  },
};
