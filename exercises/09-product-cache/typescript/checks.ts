import assert from 'node:assert/strict';

async function setup(load) {
  const { ProductService } = await load('product-service.ts');
  const { ProductCache } = await load('product-cache.ts');
  let time = 0;
  let reads = 0;
  const products = new Map([['p', { id: 'p', name: 'Pencil' }]]);
  const service = new ProductService({
    get(id) { reads++; return products.get(id); },
    put(product) { products.set(product.id, product); },
  }, new ProductCache(() => time));
  return { service, reads: () => reads, advance: () => { time += 60_000; } };
}

export const cases = {
  async ttl(load) {
    const { service, reads, advance } = await setup(load);
    service.get('p');
    service.get('p');
    assert.equal(reads(), 1);
    advance();
    service.get('p');
    assert.equal(reads(), 2);
  },
  async 'read-after-update'(load) {
    const { service } = await setup(load);
    service.get('p');
    service.update({ id: 'p', name: 'Red pencil' });
    assert.equal(service.get('p').name, 'Red pencil');
  },
};
