import type { Subscription } from "../domain/subscription.aggregate";

export interface ISubscriptionsRepository {
  find(id: string): Promise<Subscription | undefined>;
  save(subscription: Subscription): Promise<void>;
}
