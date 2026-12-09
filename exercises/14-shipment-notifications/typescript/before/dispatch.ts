import type { NotificationGateway } from './notification-gateway.ts';
import type { ShipmentEvent } from './shipment-event.ts';

export async function dispatch(event: ShipmentEvent, notifications: NotificationGateway) {
  await notifications.send(event.address, event.trackingCode, event.id);
}
