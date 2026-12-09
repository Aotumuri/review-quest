import { newestFirst, type Order } from './order-store.ts';

export function listOrders(orders: readonly Order[], size: number, offset = 0) {
  const items = newestFirst(orders).slice(offset, offset + size);
  const next = offset + size < orders.length ? offset + size : null;
  return { items, next };
}
