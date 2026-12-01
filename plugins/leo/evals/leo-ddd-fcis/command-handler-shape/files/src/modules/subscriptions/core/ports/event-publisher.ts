export interface IEventPublisher {
  publish(event: { type: string; subscriptionId: string }): Promise<void>;
}
export interface IClock {
  now(): string;
}
