export function effectiveNotifications(preference: boolean | undefined) {
  return preference ?? false;
}
