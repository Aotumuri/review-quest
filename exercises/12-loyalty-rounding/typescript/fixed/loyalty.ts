import { centsForOrder, type CartLine } from './cart-lines.ts';

export function points(lines: CartLine[], centsPerPoint: number) {
  const total = centsForOrder(lines);
  const remainder = total % centsPerPoint;
  const whole = (total - remainder) / centsPerPoint;
  return whole + Number(remainder >= Math.ceil(centsPerPoint / 2));
}
