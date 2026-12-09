import assert from 'node:assert/strict';

export const cases = {
  async standard(importSource) {
    const { quote } = await importSource('quote.ts');
    assert.deepEqual(quote(4200, 0, 'standard'), { merchandise: 4200, delivery: 600 });
    assert.deepEqual(quote(5000, 0, 'standard'), { merchandise: 5000, delivery: 0 });
  },
  async 'discount-crosses-threshold'(importSource) {
    const { quote } = await importSource('quote.ts');
    assert.deepEqual(quote(5200, 500, 'standard'), { merchandise: 4700, delivery: 600 });
  },
  async 'remote-surcharge'(importSource) {
    const { quote } = await importSource('quote.ts');
    assert.deepEqual(quote(5500, 0, 'remote'), { merchandise: 5500, delivery: 400 });
  },
};
