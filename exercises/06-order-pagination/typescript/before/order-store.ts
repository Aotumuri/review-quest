export interface Order {
  id: number;
  createdAt: number;
}

export function compareOrders(a: Order, b: Order) {
  return b.createdAt - a.createdAt || b.id - a.id;
}

export function newestFirst(orders: readonly Order[]) {
  return [...orders].sort(compareOrders);
}
