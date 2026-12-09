import { defaultNotifications, type Settings } from './settings.ts';

export interface SettingsPatch {
  locale?: Settings['locale'];
  notifications?: Partial<Settings['notifications']>;
}

export function applyPatch(settings: Settings, patch: SettingsPatch): Settings {
  return {
    locale: patch.locale ?? settings.locale,
    notifications: patch.notifications
      ? { ...defaultNotifications(), ...patch.notifications }
      : { ...settings.notifications },
  };
}
