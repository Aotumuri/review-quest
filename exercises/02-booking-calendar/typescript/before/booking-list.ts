import { dayStart } from './calendar.ts';

export interface Booking {
  id: string;
  startsAt: string;
}

export function listBookings(bookings: Booking[], from: string) {
  const start = dayStart(from);
  return bookings.filter(({ startsAt }) => {
    const timestamp = Date.parse(startsAt);
    return timestamp >= start;
  });
}
