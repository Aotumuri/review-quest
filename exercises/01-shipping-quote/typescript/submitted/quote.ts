import { baseRate, remoteRate } from './rates.ts';

export function quote(subtotal: number, coupon: number, area: 'standard' | 'remote') {
  const merchandise = Math.max(0, subtotal - coupon);
  const delivery = baseRate(subtotal);
  const surcharge = delivery === 0 ? 0 : remoteRate(area);
  return { merchandise, delivery: delivery + surcharge };
}
