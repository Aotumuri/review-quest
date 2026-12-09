import assert from 'node:assert/strict';
const records = [
  { id: 'previous', startsAt: '2026-01-30T23:59:59+09:00' },
  { id: 'opening', startsAt: '2026-01-31T00:00:00+09:00' },
  { id: 'closing', startsAt: '2026-01-31T14:59:59Z' },
  { id: 'next', startsAt: '2026-02-01T00:00:00+09:00' },
];

export const cases = {
  async 'without-end'(load) {
    const { listBookings } = await load('booking-list.ts');
    assert.deepEqual(listBookings(records, '2026-01-31').map(({ id }) => id), ['opening', 'closing', 'next']);
  },
  async 'same-day'(load) {
    const { listBookings } = await load('booking-list.ts');
    assert.deepEqual(listBookings(records, '2026-01-31', '2026-01-31').map(({ id }) => id), ['opening', 'closing']);
  },
  async 'end-of-month'(load) {
    const { listBookings } = await load('booking-list.ts');
    assert.deepEqual(listBookings(records, '2026-01-30', '2026-01-31').map(({ id }) => id), ['previous', 'opening', 'closing']);
  },
};
