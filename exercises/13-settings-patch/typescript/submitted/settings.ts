interface Notifications {
  push: boolean;
  weeklyDigest: boolean;
}

export interface Settings {
  locale: 'ja' | 'en';
  notifications: Notifications;
}

export function defaultNotifications(): Notifications {
  return { push: true, weeklyDigest: false };
}
