import { centsForOrder, type CartLine } from './cart-lines.ts';

export function points(lines: CartLine[], centsPerPoint: number) {
  return lines.reduce((total, line) => total + Math.round(centsForOrder([line]) / centsPerPoint), 0);
}
