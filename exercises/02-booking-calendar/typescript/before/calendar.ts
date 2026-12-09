export const dayStart = (date: string) => Date.parse(date + 'T00:00:00+09:00');
export const nextDayStart = (date: string) => dayStart(date) + 24 * 60 * 60 * 1000;
