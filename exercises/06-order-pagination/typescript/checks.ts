import assert from 'node:assert/strict';
export const cases = {
  async 'distinct-timestamps'(load) {
    const { listOrders } = await load('order-page.ts');
    const orders = [{ id: 1, createdAt: 10 }, { id: 2, createdAt: 20 }];
    const first = listOrders(orders, 1);
    assert.deepEqual(first.next, { id: 2, createdAt: 20 });
    assert.deepEqual(listOrders(orders, 1, first.next), { items: [orders[0]], next: null });
  },
  async 'equal-timestamps'(load) {
    const { listOrders } = await load('order-page.ts');
    const orders = [{ id: 1, createdAt: 10 }, { id: 3, createdAt: 20 }, { id: 2, createdAt: 20 }];
    const first = listOrders(orders, 1);
    assert.deepEqual(listOrders(orders, 2, first.next), { items: [orders[2], orders[0]], next: null });
  },
};
