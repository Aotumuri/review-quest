import { compareOrders, newestFirst, type Order } from './order-store.ts';

type Cursor = Pick<Order, 'createdAt' | 'id'>;

export function listOrders(orders: readonly Order[], size: number, cursor?: Cursor) {
  const ordered = newestFirst(orders);
  const remaining = cursor ? ordered.filter((order) => compareOrders(order, cursor) > 0) : ordered;
  const items = remaining.slice(0, size);
  const last = items.at(-1);
  const next = last && remaining.length > size ? { createdAt: last.createdAt, id: last.id } : null;
  return { items, next };
}
