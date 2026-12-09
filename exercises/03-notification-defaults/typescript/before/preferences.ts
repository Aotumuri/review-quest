import { defaultNotifications } from './plan-defaults.ts';

export function effectiveNotifications(preference: boolean | undefined) {
  return preference ?? defaultNotifications();
}
