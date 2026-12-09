import { dayStart, nextDayStart } from './calendar.ts';

export interface Booking {
  id: string;
  startsAt: string;
}

export function listBookings(bookings: Booking[], from: string, through?: string) {
  const start = dayStart(from);
  const end = through ? nextDayStart(through) : Infinity;
  return bookings.filter(({ startsAt }) => {
    const timestamp = Date.parse(startsAt);
    return timestamp >= start && timestamp < end;
  });
}
