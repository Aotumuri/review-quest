export interface NotificationGateway {
  send(address: string, trackingCode: string, deliveryKey: string): Promise<void>;
}
