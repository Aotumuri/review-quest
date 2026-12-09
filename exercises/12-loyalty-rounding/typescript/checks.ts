import assert from 'node:assert/strict';

export const cases = {
  async 'exact-points'(load) {
    const { points } = await load('loyalty.ts');
    assert.equal(points([{ unitCents: 50, quantity: 4 }], 100), 2);
    assert.equal(points([], 100), 0);
  },
  async 'round-after-sum'(load) {
    const { points } = await load('loyalty.ts');
    assert.equal(points([{ unitCents: 40, quantity: 1 }, { unitCents: 40, quantity: 1 }], 100), 1);
  },
  async 'round-half-up'(load) {
    const { points } = await load('loyalty.ts');
    assert.equal(points([{ unitCents: 125, quantity: 1 }, { unitCents: 125, quantity: 1 }], 100), 3);
    assert.equal(points([{ unitCents: 50, quantity: 1 }], 100), 1);
  },
};
