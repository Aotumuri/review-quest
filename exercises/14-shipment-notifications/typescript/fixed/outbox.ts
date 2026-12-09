import type { ShipmentEvent } from './shipment-event.ts';

interface OutboxEntry {
  event: ShipmentEvent;
  sent: boolean;
}

export class Outbox {
  private readonly entries: OutboxEntry[];

  constructor(events: readonly ShipmentEvent[]) {
    this.entries = events.map((event) => ({ event, sent: false }));
  }

  pending() {
    return this.entries.filter((entry) => !entry.sent).map((entry) => entry.event);
  }

  markSent(id: string) {
    const entry = this.entries.find(({ event }) => event.id === id);
    if (!entry) throw new Error('unknown shipment');
    entry.sent = true;
  }
}
