import type { NotificationGateway } from './notification-gateway.ts';
import type { Outbox } from './outbox.ts';

export async function dispatch(outbox: Outbox, notifications: NotificationGateway) {
  const failed: string[] = [];
  for (const item of outbox.pending()) {
    try {
      await notifications.send(item.address, item.trackingCode, item.id);
      outbox.markSent(item.id);
    } catch {
      failed.push(item.id);
    }
  }
  return failed;
}
