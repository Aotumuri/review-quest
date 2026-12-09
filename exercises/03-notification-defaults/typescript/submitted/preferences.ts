import { defaultNotifications } from './plan-defaults.ts';

export function effectiveNotifications(plan: 'free' | 'team', preference: boolean | undefined) {
  return preference || defaultNotifications(plan);
}
