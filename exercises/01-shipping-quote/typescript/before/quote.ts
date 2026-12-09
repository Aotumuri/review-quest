import { baseRate, remoteRate } from './rates.ts';

export function quote(subtotal: number, area: 'standard' | 'remote') {
  return { merchandise: subtotal, delivery: baseRate(subtotal) + remoteRate(area) };
}
